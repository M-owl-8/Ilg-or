import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const group = await prisma.group.findUnique({ where: { id } });
  if (!group) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.groupMember.upsert({
    where: { groupId_userId: { groupId: id, userId: session.user.id } },
    create: { groupId: id, userId: session.user.id },
    update: {},
  });

  return NextResponse.json({ joined: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  await prisma.groupMember.deleteMany({
    where: { groupId: id, userId: session.user.id },
  });

  return NextResponse.json({ joined: false });
}
