import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = session.user.role;
  if (role !== "HEAD_MENTOR" && role !== "SUB_MENTOR" && role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (role !== "ADMIN" && project.regionId !== session.user.regionId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (project.status !== "PUBLISHED" && project.status !== "MATCHING") {
    return NextResponse.json({ error: "Project not in assignable state" }, { status: 400 });
  }

  const { developerId } = await req.json();
  const developer = await prisma.user.findUnique({ where: { id: developerId } });
  if (!developer || developer.role !== "DEVELOPER") {
    return NextResponse.json({ error: "Invalid developer" }, { status: 400 });
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      developerId,
      mentorId: session.user.id,
      status: "NEGOTIATION",
    },
  });

  await prisma.projectStatusLog.create({
    data: {
      projectId: id,
      fromStatus: project.status,
      toStatus: "NEGOTIATION",
      changedById: session.user.id,
      note: `Dasturchi tayinlandi: ${developer.name}`,
    },
  });

  return NextResponse.json(updated);
}
