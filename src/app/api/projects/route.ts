import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const regionId = searchParams.get("regionId");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (regionId) where.regionId = regionId;

  // Scope by role
  const role = session.user.role;
  if (role === "CLIENT") {
    where.clientId = session.user.id;
  } else if (role === "DEVELOPER" || role === "SUB_MENTOR") {
    // Developers see published projects in their region + their assigned projects
    if (!status || status === "PUBLISHED") {
      where.status = "PUBLISHED";
      if (session.user.regionId) where.regionId = session.user.regionId;
    } else {
      where.developerId = session.user.id;
    }
  } else if (role === "HEAD_MENTOR") {
    if (session.user.regionId) where.regionId = session.user.regionId;
  }
  // ADMIN sees all

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        client: { select: { id: true, name: true, avatar: true } },
        developer: { select: { id: true, name: true, avatar: true, level: true } },
        region: { select: { id: true, name: true } },
        _count: { select: { interests: true } },
      },
    }),
    prisma.project.count({ where }),
  ]);

  return NextResponse.json({ projects, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "CLIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, type, regionId } = body;
  if (!title || !type) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const rId = regionId ?? session.user.regionId;
  if (!rId) return NextResponse.json({ error: "Region required" }, { status: 400 });

  const project = await prisma.project.create({
    data: {
      clientId: session.user.id,
      regionId: rId,
      title,
      type,
      status: "DRAFT",
      wizardData: { create: { completedSteps: 0 } },
    },
    include: { wizardData: true },
  });

  await prisma.projectStatusLog.create({
    data: {
      projectId: project.id,
      toStatus: "DRAFT",
      changedById: session.user.id,
    },
  });

  return NextResponse.json(project, { status: 201 });
}
