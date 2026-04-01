import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, name: true, avatar: true, bio: true, regionId: true } },
      developer: { select: { id: true, name: true, avatar: true, level: true, githubUrl: true, metrics: true } },
      mentor: { select: { id: true, name: true, avatar: true } },
      region: true,
      wizardData: true,
      deadlineNegotiations: {
        orderBy: { createdAt: "desc" },
        include: { proposedBy: { select: { id: true, name: true, role: true } } },
      },
      statusLogs: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { changedBy: { select: { id: true, name: true, role: true } } },
      },
      ratings: {
        include: {
          fromUser: { select: { id: true, name: true, avatar: true } },
        },
      },
      interests: {
        include: {
          developer: { select: { id: true, name: true, avatar: true, level: true, metrics: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Access control
  const role = session.user.role;
  const uid = session.user.id;
  const isOwner = project.clientId === uid || project.developerId === uid;
  const isMentorRegion = (role === "HEAD_MENTOR" || role === "SUB_MENTOR") && project.regionId === session.user.regionId;
  const isAdmin = role === "ADMIN";
  const isPubliclyVisible = project.status === "PUBLISHED";
  if (!isOwner && !isMentorRegion && !isAdmin && !isPubliclyVisible) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Only client owner or admin can update project metadata
  if (project.clientId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const allowed = ["title", "description", "type", "features", "estimatedPriceMin", "estimatedPriceMax", "deadline"];
  const data: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }

  // Save wizard step data if provided
  if (body.wizardStep && body.wizardData) {
    await prisma.projectWizardData.upsert({
      where: { projectId: id },
      create: { projectId: id, [`step${body.wizardStep}`]: body.wizardData, completedSteps: body.wizardStep },
      update: { [`step${body.wizardStep}`]: body.wizardData, completedSteps: { set: Math.max(body.wizardStep) } },
    });
  }

  const updated = await prisma.project.update({ where: { id }, data });
  return NextResponse.json(updated);
}
