import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Qoralama", PUBLISHED: "E'lon qilingan", MATCHING: "Moslashtirish",
  NEGOTIATION: "Muzokara", IN_PROGRESS: "Jarayonda", REVIEW: "Ko'rib chiqish",
  REVISION: "Qayta ishlash", COMPLETED: "Yakunlangan", CANCELLED: "Bekor qilingan",
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin", HEAD_MENTOR: "Bosh mentor", SUB_MENTOR: "Mentor",
  DEVELOPER: "Dasturchi", CLIENT: "Mijoz",
};

export default async function AdminAnalyticsPage() {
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
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.user.count({ where: { createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
    prisma.project.count(),
    prisma.project.count({ where: { status: { in: ["IN_PROGRESS", "REVIEW", "REVISION"] } } }),
    prisma.project.count({ where: { status: "COMPLETED" } }),
    prisma.project.aggregate({ _sum: { finalPrice: true }, where: { status: "COMPLETED" } }),
    prisma.region.findMany({
      include: { _count: { select: { users: true, projects: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.project.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
  ]);

  const growth = newUsersLastMonth > 0
    ? ((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth * 100).toFixed(1)
    : "—";

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Tahlil</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Jami foydalanuvchilar" value={totalUsers} />
        <StatCard label="Bu oy yangi" value={`${newUsersThisMonth} (+${growth}%)`} />
        <StatCard label="Faol loyihalar" value={activeProjects} />
        <StatCard label="Yakunlangan" value={completedProjects} />
      </div>

      {totalRevenue._sum.finalPrice && (
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Jami tushum (yakunlangan loyihalar)</p>
          <p className="text-3xl font-bold mt-1">${totalRevenue._sum.finalPrice.toLocaleString()}</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Loyihalar holati bo'yicha</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {projectsByStatus.map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <span className="text-sm">{STATUS_LABELS[s.status] ?? s.status}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 bg-muted rounded-full overflow-hidden w-24">
                    <div className="h-full bg-foreground rounded-full"
                      style={{ width: `${Math.min(100, (s._count.id / totalProjects) * 100)}%` }} />
                  </div>
                  <span className="text-sm font-medium w-6 text-right">{s._count.id}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Foydalanuvchilar roli bo'yicha</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {usersByRole.map((r) => (
              <div key={r.role} className="flex items-center justify-between">
                <span className="text-sm">{ROLE_LABELS[r.role] ?? r.role}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 bg-muted rounded-full overflow-hidden w-24">
                    <div className="h-full bg-foreground rounded-full"
                      style={{ width: `${Math.min(100, (r._count.id / totalUsers) * 100)}%` }} />
                  </div>
                  <span className="text-sm font-medium w-6 text-right">{r._count.id}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Viloyatlar bo'yicha</CardTitle></CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Viloyat</th>
                  <th className="text-right px-4 py-2 font-medium">Foydalanuvchilar</th>
                  <th className="text-right px-4 py-2 font-medium">Loyihalar</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {regionStats
                  .sort((a, b) => b._count.users - a._count.users)
                  .map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30">
                      <td className="px-4 py-2">{r.name}</td>
                      <td className="px-4 py-2 text-right">{r._count.users}</td>
                      <td className="px-4 py-2 text-right">{r._count.projects}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
