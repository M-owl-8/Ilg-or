import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role;
  if (role !== "HEAD_MENTOR" && role !== "SUB_MENTOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const regionId = session.user.regionId;

  const [
    totalDevelopers, activeDevelopers,
    totalProjects, activeProjects, completedProjects,
    projectsByStatus,
    topDevelopers,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "DEVELOPER", regionId: regionId ?? undefined } }),
    prisma.user.count({ where: { role: "DEVELOPER", regionId: regionId ?? undefined, isActive: true } }),
    prisma.project.count({ where: { regionId: regionId ?? undefined } }),
    prisma.project.count({ where: { regionId: regionId ?? undefined, status: { in: ["IN_PROGRESS", "REVIEW"] } } }),
    prisma.project.count({ where: { regionId: regionId ?? undefined, status: "COMPLETED" } }),
    prisma.project.groupBy({
      by: ["status"],
      _count: { id: true },
      where: { regionId: regionId ?? undefined },
    }),
    prisma.user.findMany({
      where: { role: "DEVELOPER", regionId: regionId ?? undefined },
      include: { metrics: true },
      orderBy: { metrics: { avgClientRating: "desc" } },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    developers: { total: totalDevelopers, active: activeDevelopers },
    projects: { total: totalProjects, active: activeProjects, completed: completedProjects },
    projectsByStatus: Object.fromEntries(projectsByStatus.map((s) => [s.status, s._count.id])),
    topDevelopers,
  });
}
