import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    totalUsers, newUsersThisMonth, newUsersLastMonth,
    totalProjects, activeProjects, completedProjects,
    totalRevenue,
    regionStats,
    projectsByStatus,
    usersByRole,
    recentActivity,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.user.count({ where: { createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
    prisma.project.count(),
    prisma.project.count({ where: { status: { in: ["IN_PROGRESS", "REVIEW", "REVISION"] } } }),
    prisma.project.count({ where: { status: "COMPLETED" } }),
    prisma.project.aggregate({ _sum: { finalPrice: true }, where: { status: "COMPLETED" } }),
    prisma.region.findMany({
      include: {
        _count: { select: { users: true, projects: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.project.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
    prisma.projectStatusLog.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        project: { select: { title: true } },
        changedBy: { select: { name: true, role: true } },
      },
    }),
  ]);

  const userGrowth = newUsersLastMonth > 0
    ? ((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100
    : 0;

  return NextResponse.json({
    users: { total: totalUsers, newThisMonth: newUsersThisMonth, growth: userGrowth.toFixed(1) },
    projects: { total: totalProjects, active: activeProjects, completed: completedProjects },
    revenue: { total: totalRevenue._sum.finalPrice ?? 0 },
    regionStats,
    projectsByStatus: Object.fromEntries(projectsByStatus.map((s) => [s.status, s._count.id])),
    usersByRole: Object.fromEntries(usersByRole.map((r) => [r.role, r._count.id])),
    recentActivity,
  });
}
