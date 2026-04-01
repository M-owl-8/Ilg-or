import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Qoralama", PUBLISHED: "E'lon qilingan", MATCHING: "Moslashtirish",
  NEGOTIATION: "Muzokara", IN_PROGRESS: "Jarayonda", REVIEW: "Ko'rib chiqish",
  REVISION: "Qayta ishlash", COMPLETED: "Yakunlangan", CANCELLED: "Bekor qilingan",
};

const LEVEL_LABELS: Record<string, string> = {
  INTERN: "Intern", JUNIOR: "Junior", MID: "Mid", SENIOR: "Senior", LEAD: "Lead",
};

export default async function MentorAnalyticsPage() {
  const session = await auth();
  const regionId = session!.user.regionId;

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
      where: { role: "DEVELOPER", regionId: regionId ?? undefined, isActive: true },
      include: { metrics: true },
      orderBy: { metrics: { avgClientRating: "desc" } },
      take: 5,
    }),
  ]);

  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold">Viloyat tahlili</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Jami dasturchilar" value={totalDevelopers} />
        <StatCard label="Faol" value={activeDevelopers} />
        <StatCard label="Faol loyihalar" value={activeProjects} />
        <StatCard label="Yakunlangan" value={completedProjects} />
      </div>

      <Card>
        <CardHeader><CardTitle>Loyihalar holati</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {projectsByStatus.map((s) => (
            <div key={s.status} className="flex items-center justify-between">
              <span className="text-sm">{STATUS_LABELS[s.status] ?? s.status}</span>
              <div className="flex items-center gap-2">
                <div className="h-2 bg-muted rounded-full overflow-hidden w-28">
                  <div className="h-full bg-foreground rounded-full"
                    style={{ width: `${totalProjects ? Math.min(100, (s._count.id / totalProjects) * 100) : 0}%` }} />
                </div>
                <span className="text-sm font-medium w-5 text-right">{s._count.id}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {topDevelopers.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Top dasturchilar</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {topDevelopers.map((dev, i) => (
              <div key={dev.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="text-sm font-bold text-muted-foreground w-5">{i + 1}</span>
                <Avatar src={dev.avatar} name={dev.name} size="sm" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{dev.name}</span>
                    {dev.level && <Badge variant="secondary" className="text-xs">{LEVEL_LABELS[dev.level] ?? dev.level}</Badge>}
                  </div>
                  {dev.metrics && (
                    <div className="text-xs text-muted-foreground">
                      ⭐ {dev.metrics.avgClientRating.toFixed(1)} · {dev.metrics.completedProjects} ta loyiha
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
