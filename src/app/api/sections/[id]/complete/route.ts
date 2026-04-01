import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const progress = await prisma.learningProgress.upsert({
    where: { userId_sectionId: { userId: session.user.id, sectionId: id } },
    create: { userId: session.user.id, sectionId: id, completed: true, completedAt: new Date() },
    update: { completed: true, completedAt: new Date() },
  });

  return NextResponse.json(progress);
}
