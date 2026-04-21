import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { calculateWacScore } from "@/lib/scoring";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as { id?: string }).id) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { id: whackId } = params;
  const { value } = await req.json();

  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return NextResponse.json({ error: "Rating must be 1-5" }, { status: 400 });
  }

  const whack = await prisma.whack.findUnique({ where: { id: whackId } });
  if (!whack) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existing = await prisma.rating.findUnique({
    where: { userId_whackId: { userId, whackId } },
  });

  let newRatingCount = whack.ratingCount;
  let newTotalRating = whack.comprehensiveRating * whack.ratingCount;

  if (existing) {
    newTotalRating = newTotalRating - existing.value + value;
    await prisma.rating.update({ where: { id: existing.id }, data: { value } });
  } else {
    newTotalRating += value;
    newRatingCount += 1;
    await prisma.rating.create({ data: { userId, whackId, value } });
  }

  const newAvg = newRatingCount > 0 ? newTotalRating / newRatingCount : 0;

  const updated = await prisma.whack.update({
    where: { id: whackId },
    data: {
      comprehensiveRating: Math.round(newAvg * 100) / 100,
      ratingCount: newRatingCount,
      wacScore: calculateWacScore({
        wordCount: whack.wordCount,
        communityScore: whack.communityScore,
        comprehensiveRating: newAvg,
        ratingCount: newRatingCount,
      }),
    },
  });

  return NextResponse.json({
    comprehensiveRating: updated.comprehensiveRating,
    ratingCount: updated.ratingCount,
    wacScore: updated.wacScore,
  });
}
