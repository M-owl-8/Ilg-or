import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversations = await prisma.conversation.findMany({
    where: {
      members: { some: { userId: session.user.id } },
    },
    orderBy: { messages: { _count: "desc" } },
    include: {
      members: {
        include: { user: { select: { id: true, name: true, avatar: true } } },
      },
      project: { select: { id: true, title: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { sender: { select: { name: true } } },
      },
    },
  });

  return NextResponse.json(conversations);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId, projectId } = await req.json();

  // Find or create direct conversation
  if (userId) {
    const existing = await prisma.conversation.findFirst({
      where: {
        type: "DIRECT",
        members: { every: { userId: { in: [session.user.id, userId] } } },
      },
      include: { members: true },
    });

    if (existing && existing.members.length === 2) return NextResponse.json(existing);

    const conv = await prisma.conversation.create({
      data: {
        type: "DIRECT",
        members: {
          create: [{ userId: session.user.id }, { userId }],
        },
      },
      include: { members: { include: { user: { select: { id: true, name: true, avatar: true } } } } },
    });
    return NextResponse.json(conv, { status: 201 });
  }

  // Project conversation
  if (projectId) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const existing = await prisma.conversation.findUnique({ where: { projectId } });
    if (existing) return NextResponse.json(existing);

    const members = [project.clientId, project.developerId, project.mentorId].filter(Boolean) as string[];
    const conv = await prisma.conversation.create({
      data: {
        type: "PROJECT",
        projectId,
        members: { create: members.map((uid) => ({ userId: uid })) },
      },
    });
    return NextResponse.json(conv, { status: 201 });
  }

  return NextResponse.json({ error: "userId or projectId required" }, { status: 400 });
}
