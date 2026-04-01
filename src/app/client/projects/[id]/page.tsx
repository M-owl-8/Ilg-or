import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { ProjectActions } from "./project-actions";

export default async function ClientProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (session?.user.role !== "CLIENT") redirect("/client/dashboard");

  const project = await prisma.project.findUnique({
    where: { id, clientId: session.user.id },
    include: {
      developer: { select: { id: true, name: true, avatar: true, level: true, metrics: true } },
      mentor: { select: { id: true, name: true, avatar: true } },
      region: true,
      deadlineNegotiations: {
        orderBy: { createdAt: "desc" },
        include: { proposedBy: { select: { id: true, name: true, role: true } } },
      },
      statusLogs: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { changedBy: { select: { id: true, name: true, role: true } } },
      },
      ratings: { where: { fromUserId: session.user.id } },
    },
  });

  if (!project) notFound();

  const hasRated = project.ratings.length > 0;
  const pendingNeg = project.deadlineNegotiations.find(
    (n) => n.status === "PENDING" && n.proposedById !== session.user.id
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-semibold">{project.title}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">{project.region.name}</p>
        </div>
        <ProjectActions project={project} userId={session.user.id} hasRated={hasRated} pendingNegId={pendingNeg?.id} />
      </div>

      {project.status === "IN_PROGRESS" && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Bajarilish darajasi</span>
            <span className="font-medium">{project.progress}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-foreground rounded-full transition-all" style={{ width: `${project.progress}%` }} />
          </div>
        </div>
      )}

      {project.description && (
        <Card>
          <CardHeader><CardTitle>Tavsif</CardTitle></CardHeader>
          <CardContent><p className="text-sm whitespace-pre-wrap">{project.description}</p></CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4">
        {project.estimatedPriceMin && (
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Taxminiy narx</p>
              <p className="font-semibold mt-0.5">${project.estimatedPriceMin}–${project.estimatedPriceMax}</p>
            </CardContent>
          </Card>
        )}
        {project.finalPrice && (
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Kelishilgan narx</p>
              <p className="font-semibold mt-0.5">${project.finalPrice}</p>
            </CardContent>
          </Card>
        )}
        {project.deadline && (
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Muddat</p>
              <p className="font-semibold mt-0.5">{new Date(project.deadline).toLocaleDateString("uz-UZ")}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {project.developer && (
        <Card>
          <CardHeader><CardTitle>Dasturchi</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar src={project.developer.avatar} name={project.developer.name} size="md" />
              <div>
                <div className="font-medium">{project.developer.name}</div>
                {project.developer.level && (
                  <Badge variant="secondary" className="mt-0.5">{project.developer.level}</Badge>
                )}
                {project.developer.metrics && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {project.developer.metrics.completedProjects} ta yakunlangan ·{" "}
                    ⭐ {project.developer.metrics.avgClientRating.toFixed(1)}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {project.deadlineNegotiations.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Muddat muzokaralari</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {project.deadlineNegotiations.slice(0, 5).map((n) => (
              <div key={n.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="text-sm">
                  <span className="font-medium">{n.proposedBy.name}</span>
                  {" — "}
                  {new Date(n.proposedDate).toLocaleDateString("uz-UZ")}
                  {n.note && <span className="text-muted-foreground ml-1">({n.note})</span>}
                </div>
                <Badge variant={n.status === "ACCEPTED" ? "success" : n.status === "REJECTED" ? "destructive" : "warning"}>
                  {n.status === "PENDING" ? "Kutilmoqda" : n.status === "ACCEPTED" ? "Qabul qilindi" : "Rad etildi"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Holat tarixi</CardTitle></CardHeader>
        <CardContent className="divide-y">
          {project.statusLogs.map((log) => (
            <div key={log.id} className="py-2 first:pt-0 last:pb-0 text-sm flex justify-between">
              <div>
                {log.fromStatus && <span className="text-muted-foreground">{log.fromStatus} → </span>}
                <span className="font-medium">{log.toStatus}</span>
                {log.note && <span className="text-muted-foreground"> · {log.note}</span>}
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {new Date(log.createdAt).toLocaleDateString("uz-UZ")}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
