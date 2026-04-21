import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const createWhackSchema = z.object({
  promptWords: z.string().min(1).max(500),
  aiModel: z.string().min(1),
  aiModelVersion: z.string().optional(),
  screenshotUrl: z.string().min(1),
  responseText: z.string().optional(),
  description: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as { id?: string }).id) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const body = await req.json();
  const parsed = createWhackSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { promptWords, aiModel, aiModelVersion, screenshotUrl, responseText, description } = parsed.data;
  const wordCount = promptWords.trim().split(/\s+/).length;

  if (wordCount > 10) {
    return NextResponse.json({ error: "Maximum 10 words allowed" }, { status: 400 });
  }

  // Rate limit: 10 per 24h
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentCount = await prisma.whack.count({
    where: { userId, createdAt: { gte: dayAgo } },
  });
  if (recentCount >= 10) {
    return NextResponse.json({ error: "Rate limit: 10 submissions per 24 hours" }, { status: 429 });
  }

  const whack = await prisma.whack.create({
    data: {
      promptWords: promptWords.trim(),
      wordCount,
      aiModel,
      aiModelVersion,
      screenshotUrl,
      responseText,
      description,
      userId,
    },
    include: { user: { select: { name: true, username: true, image: true } } },
  });

  // Update user stats
  await prisma.user.update({
    where: { id: userId },
    data: { totalWhacks: { increment: 1 } },
  });

  return NextResponse.json(whack, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const sort = searchParams.get("sort") || "newest";
  const model = searchParams.get("model");
  const wordCount = searchParams.get("wordCount");

  const where: Record<string, unknown> = { status: "active" };
  if (model) where.aiModel = model;
  if (wordCount) where.wordCount = parseInt(wordCount);

  const orderBy: Record<string, string> =
    sort === "score" ? { wacScore: "desc" } :
    sort === "votes" ? { communityScore: "desc" } :
    { createdAt: "desc" };

  const [whacks, total] = await Promise.all([
    prisma.whack.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: { user: { select: { name: true, username: true, image: true } } },
    }),
    prisma.whack.count({ where }),
  ]);

  return NextResponse.json({ whacks, total, page, pages: Math.ceil(total / limit) });
}
