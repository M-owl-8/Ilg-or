import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.postLike.upsert({
    where: { postId_userId: { postId: id, userId: session.user.id } },
    create: { postId: id, userId: session.user.id },
    update: {},
  });

  const count = await prisma.postLike.count({ where: { postId: id } });
  return NextResponse.json({ likes: count });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.postLike.deleteMany({
    where: { postId: id, userId: session.user.id },
  });

  const count = await prisma.postLike.count({ where: { postId: id } });
  return NextResponse.json({ likes: count });
}
