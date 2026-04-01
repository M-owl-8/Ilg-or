import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { DeveloperProjectActions } from "./project-actions";

export default async function DeveloperProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const uid = session!.user.id;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, name: true, avatar: true } },
      developer: { select: { id: true, name: true } },
      mentor: { select: { id: true, name: true, avatar: true } },
      region: true,
      deadlineNegotiations: {
        orderBy: { createdAt: "desc" },
        include: { proposedBy: { select: { id: true, name: true, role: true } } },
      },
      interests: { where: { developerId: uid } },
      ratings: { where: { fromUserId: uid } },
    },
  });

  if (!project) notFound();

  const isAssigned = project.developerId === uid;
  const isPublished = project.status === "PUBLISHED";
  const isInterested = project.interests.length > 0;
  const hasRated = project.ratings.length > 0;

  // Only show if assigned or published
  if (!isAssigned && !isPublished) notFound();

  const pendingNeg = project.deadlineNegotiations.find(
    (n) => n.status === "PENDING" && n.proposedById !== uid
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
        <DeveloperProjectActions
          project={project}
          userId={uid}
          isInterested={isInterested}
          isAssigned={isAssigned}
          hasRated={hasRated}
          pendingNegId={pendingNeg?.id}
        />
      </div>

      {isAssigned && project.status === "IN_PROGRESS" && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Bajarilish darajasi</span>
            <span className="font-medium">{project.progress}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-foreground rounded-full" style={{ width: `${project.progress}%` }} />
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

      <Card>
        <CardHeader><CardTitle>Mijoz</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Avatar src={project.client.avatar} name={project.client.name} size="md" />
            <div className="font-medium">{project.client.name}</div>
          </div>
        </CardContent>
      </Card>

      {project.mentor && (
        <Card>
          <CardHeader><CardTitle>Mentor</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar src={project.mentor.avatar} name={project.mentor.name} size="sm" />
              <div className="font-medium">{project.mentor.name}</div>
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
                </div>
                <Badge variant={n.status === "ACCEPTED" ? "success" : n.status === "REJECTED" ? "destructive" : "warning"}>
                  {n.status === "PENDING" ? "Kutilmoqda" : n.status === "ACCEPTED" ? "Qabul" : "Rad"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
