import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AssessmentForm } from "./assessment-form";

const LEVEL_LABELS: Record<string, string> = {
  INTERN: "Intern", JUNIOR: "Junior", MID: "Mid", SENIOR: "Senior", LEAD: "Lead",
};

export default async function MentorDeveloperDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const developer = await prisma.user.findUnique({
    where: { id, role: "DEVELOPER" },
    include: {
      metrics: true,
      region: { select: { name: true } },
      developerProjects: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, title: true, status: true },
      },
      assessmentsReceived: {
        where: { mentorId: session!.user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
      },
      promotionRequests: {
        where: { status: "PENDING" },
        take: 1,
      },
    },
  });

  if (!developer) notFound();

  const hasPendingPromotion = developer.promotionRequests.length > 0;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-start gap-4">
        <Avatar src={developer.avatar} name={developer.name} size="lg" />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{developer.name}</h1>
            {developer.level && <Badge variant="secondary">{LEVEL_LABELS[developer.level] ?? developer.level}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{developer.email}</p>
          {developer.region && <p className="text-sm text-muted-foreground">{developer.region.name}</p>}
        </div>
      </div>

      {developer.metrics && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Yakunlangan", value: developer.metrics.completedProjects },
            { label: "Vaqtida (%)", value: `${developer.metrics.onTimePercent.toFixed(0)}%` },
            { label: "Mijoz bahosi", value: developer.metrics.avgClientRating.toFixed(1) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border p-3 text-center">
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {developer.developerProjects.length > 0 && (
        <Card>
          <CardHeader><CardTitle>So'nggi loyihalar</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {developer.developerProjects.map((p) => (
              <div key={p.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between">
                <span className="text-sm">{p.title}</span>
                <Badge variant="secondary">{p.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {developer.assessmentsReceived.length > 0 && (
        <Card>
          <CardHeader><CardTitle>So'nggi baholashlar</CardTitle></CardHeader>
          <CardContent className="divide-y">
            {developer.assessmentsReceived.map((a) => (
              <div key={a.id} className="py-2 first:pt-0 last:pb-0">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{a.period}</span>
                  <span className="text-muted-foreground">{new Date(a.createdAt).toLocaleDateString("uz-UZ")}</span>
                </div>
                {a.notes && <p className="text-xs text-muted-foreground mt-0.5">{a.notes}</p>}
                {a.recommendPromotion && (
                  <Badge variant="warning" className="mt-1">Darajaga ko'tarish tavsiya qilingan</Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <AssessmentForm
        developerId={id}
        developerName={developer.name}
        currentLevel={developer.level ?? "INTERN"}
        hasPendingPromotion={hasPendingPromotion}
      />
    </div>
  );
}
