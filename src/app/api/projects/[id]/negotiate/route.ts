import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (project.status !== "NEGOTIATION") {
    return NextResponse.json({ error: "Project not in negotiation" }, { status: 400 });
  }

  const isParty = project.clientId === session.user.id || project.developerId === session.user.id;
  if (!isParty) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { proposedDate, note, finalPrice } = await req.json();
  if (!proposedDate) return NextResponse.json({ error: "Date required" }, { status: 400 });

  const negotiation = await prisma.deadlineNegotiation.create({
    data: {
      projectId: id,
      proposedById: session.user.id,
      proposedDate: new Date(proposedDate),
      note,
    },
    include: { proposedBy: { select: { id: true, name: true, role: true } } },
  });

  // If client proposes price too
  if (finalPrice && session.user.role === "CLIENT") {
    await prisma.project.update({ where: { id }, data: { finalPrice } });
  }

  return NextResponse.json(negotiation, { status: 201 });
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const negotiations = await prisma.deadlineNegotiation.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    include: { proposedBy: { select: { id: true, name: true, role: true } } },
  });

  return NextResponse.json(negotiations);
}
