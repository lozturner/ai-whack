import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const whack = await prisma.whack.findUnique({ where: { id: params.id } });
  if (!whack) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Simple flag: just mark as flagged (in production you'd track individual flags)
  await prisma.whack.update({
    where: { id: params.id },
    data: { status: "flagged" },
  });

  return NextResponse.json({ status: "flagged" });
}
