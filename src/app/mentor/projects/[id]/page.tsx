import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { MentorProjectActions } from "./project-actions";

export default async function MentorProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, name: true, avatar: true } },
      developer: { select: { id: true, name: true, avatar: true, level: true } },
      region: true,
      interests: {
        include: {
          developer: { select: { id: true, name: true, avatar: true, level: true, metrics: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      deadlineNegotiations: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { proposedBy: { select: { name: true, role: true } } },
      },
      statusLogs: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { changedBy: { select: { name: true, role: true } } },
      },
    },
  });

  if (!project) notFound();
  if (project.regionId !== session!.user.regionId && session!.user.role !== "ADMIN") notFound();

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
        <MentorProjectActions project={project} mentorId={session!.user.id} />
      </div>

      {project.description && (
        <Card>
          <CardHeader><CardTitle>Tavsif</CardTitle></CardHeader>
          <CardContent><p className="text-sm whitespace-pre-wrap">{project.description}</p></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Mijoz</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Avatar src={project.client.avatar} name={project.client.name} size="md" />
            <div className="font-medium">{project.client.name}</div>
          </div>
        </CardContent>
      </Card>

      {project.developer && (
        <Card>
          <CardHeader><CardTitle>Tayinlangan dasturchi</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar src={project.developer.avatar} name={project.developer.name} size="md" />
              <div>
                <div className="font-medium">{project.developer.name}</div>
                {project.developer.level && <Badge variant="secondary">{project.developer.level}</Badge>}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {project.interests.length > 0 && (project.status === "PUBLISHED" || project.status === "MATCHING") && (
        <Card>
          <CardHeader><CardTitle>Qiziqish bildirgan dasturchilar ({project.interests.length})</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {project.interests.map(({ developer }) => (
              <div key={developer.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
                <Avatar src={developer.avatar} name={developer.name} size="sm" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{developer.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {developer.level ?? "—"}
                    {developer.metrics && ` · ⭐ ${developer.metrics.avgClientRating.toFixed(1)} · ${developer.metrics.completedProjects} ta loyiha`}
                  </div>
                </div>
                <MentorProjectActions
                  project={project}
                  mentorId={session!.user.id}
                  assignDeveloperId={developer.id}
                  compact
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {project.statusLogs.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Holat tarixi</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {project.statusLogs.map((log) => (
              <div key={log.id} className="py-2 first:pt-0 last:pb-0 text-sm flex justify-between">
                <span>
                  {log.fromStatus && <span className="text-muted-foreground">{log.fromStatus} → </span>}
                  <span className="font-medium">{log.toStatus}</span>
                  {log.note && <span className="text-muted-foreground"> · {log.note}</span>}
                </span>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleDateString("uz-UZ")}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
