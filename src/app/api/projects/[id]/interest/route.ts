import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "DEVELOPER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not available" }, { status: 400 });
  }

  const { note } = await req.json();

  const interest = await prisma.projectInterest.upsert({
    where: { projectId_developerId: { projectId: id, developerId: session.user.id } },
    create: { projectId: id, developerId: session.user.id, note },
    update: { note },
  });

  return NextResponse.json(interest, { status: 201 });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "DEVELOPER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  await prisma.projectInterest.deleteMany({
    where: { projectId: id, developerId: session.user.id },
  });

  return NextResponse.json({ success: true });
}
