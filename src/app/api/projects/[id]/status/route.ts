import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Valid transitions per role
const TRANSITIONS: Record<string, Record<string, string[]>> = {
  CLIENT: {
    DRAFT: ["PUBLISHED", "CANCELLED"],
    REVIEW: ["COMPLETED", "REVISION"],
    IN_PROGRESS: ["CANCELLED"],
  },
  DEVELOPER: {
    IN_PROGRESS: ["REVIEW"],
    REVISION: ["REVIEW"],
  },
  HEAD_MENTOR: {
    PUBLISHED: ["MATCHING", "CANCELLED"],
    MATCHING: ["NEGOTIATION", "CANCELLED"],
    NEGOTIATION: ["IN_PROGRESS", "CANCELLED"],
    COMPLETED: [],
  },
  SUB_MENTOR: {
    PUBLISHED: ["MATCHING", "CANCELLED"],
    MATCHING: ["NEGOTIATION", "CANCELLED"],
    NEGOTIATION: ["IN_PROGRESS", "CANCELLED"],
  },
  ADMIN: {
    DRAFT: ["PUBLISHED", "CANCELLED"],
    PUBLISHED: ["MATCHING", "CANCELLED"],
    MATCHING: ["NEGOTIATION", "CANCELLED"],
    NEGOTIATION: ["IN_PROGRESS", "CANCELLED"],
    IN_PROGRESS: ["REVIEW", "CANCELLED"],
    REVIEW: ["COMPLETED", "REVISION"],
    REVISION: ["REVIEW", "CANCELLED"],
  },
};

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { status: newStatus, note } = await req.json();
  const role = session.user.role;
  const uid = session.user.id;

  // Check ownership/region
  const isClient = project.clientId === uid;
  const isDeveloper = project.developerId === uid;
  const isMentor = (role === "HEAD_MENTOR" || role === "SUB_MENTOR") && project.regionId === session.user.regionId;
  const isAdmin = role === "ADMIN";

  if (!isClient && !isDeveloper && !isMentor && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const allowed = TRANSITIONS[role]?.[project.status] ?? [];
  if (!allowed.includes(newStatus)) {
    return NextResponse.json({ error: `Cannot transition from ${project.status} to ${newStatus}` }, { status: 400 });
  }

  const [updated] = await Promise.all([
    prisma.project.update({ where: { id }, data: { status: newStatus } }),
    prisma.projectStatusLog.create({
      data: { projectId: id, fromStatus: project.status, toStatus: newStatus, changedById: uid, note },
    }),
  ]);

  return NextResponse.json(updated);
}
