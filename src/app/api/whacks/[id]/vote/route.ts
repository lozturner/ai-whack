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

  if (value !== 1 && value !== -1) {
    return NextResponse.json({ error: "Vote must be 1 or -1" }, { status: 400 });
  }

  const whack = await prisma.whack.findUnique({ where: { id: whackId } });
  if (!whack) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Can't vote on own whack
  if (whack.userId === userId) {
    return NextResponse.json({ error: "Cannot vote on your own whack" }, { status: 400 });
  }

  const existing = await prisma.vote.findUnique({
    where: { userId_whackId: { userId, whackId } },
  });

  let scoreDelta = value;
  if (existing) {
    if (existing.value === value) {
      // Remove vote (toggle off)
      await prisma.vote.delete({ where: { id: existing.id } });
      scoreDelta = -value;
    } else {
      // Flip vote
      await prisma.vote.update({ where: { id: existing.id }, data: { value } });
      scoreDelta = value * 2;
    }
  } else {
    await prisma.vote.create({ data: { userId, whackId, value } });
  }

  const updated = await prisma.whack.update({
    where: { id: whackId },
    data: {
      communityScore: { increment: scoreDelta },
      wacScore: calculateWacScore({
        wordCount: whack.wordCount,
        communityScore: whack.communityScore + scoreDelta,
        comprehensiveRating: whack.comprehensiveRating,
        ratingCount: whack.ratingCount,
      }),
    },
  });

  // Update whack owner's vote total
  await prisma.user.update({
    where: { id: whack.userId },
    data: { totalVotesReceived: { increment: scoreDelta } },
  });

  return NextResponse.json({ communityScore: updated.communityScore, wacScore: updated.wacScore });
}
