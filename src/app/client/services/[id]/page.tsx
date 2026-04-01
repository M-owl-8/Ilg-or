import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceRequestButton } from "./service-request-button";

const CATEGORY_LABELS: Record<string, string> = {
  consulting: "Konsalting", code_review: "Kod tekshiruv", mentoring: "Mentoring",
  design: "Dizayn", devops: "DevOps", testing: "Test", other: "Boshqa",
};

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const uid = session!.user.id;

  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      provider: { select: { id: true, name: true, avatar: true, level: true, bio: true, metrics: true } },
    },
  });

  if (!service || service.status !== "ACTIVE") notFound();

  const myRequest = await prisma.serviceRequest.findFirst({
    where: { serviceId: id, requesterId: uid },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline">{CATEGORY_LABELS[service.category] ?? service.category}</Badge>
        </div>
        <h1 className="text-2xl font-semibold">{service.title}</h1>
        <div className="text-xl font-bold mt-1">${service.price}</div>
      </div>

      <Card>
        <CardHeader><CardTitle>Dasturchi haqida</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Avatar src={service.provider.avatar} name={service.provider.name} size="md" />
            <div>
              <div className="font-medium">{service.provider.name}</div>
              {service.provider.level && <Badge variant="secondary">{service.provider.level}</Badge>}
              {service.provider.metrics && (
                <div className="text-xs text-muted-foreground mt-0.5">
                  ⭐ {service.provider.metrics.avgClientRating.toFixed(1)} ·{" "}
                  {service.provider.metrics.completedProjects} ta loyiha
                </div>
              )}
              {service.provider.bio && <p className="text-sm text-muted-foreground mt-1">{service.provider.bio}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Tavsif</CardTitle></CardHeader>
        <CardContent><p className="text-sm whitespace-pre-wrap">{service.description}</p></CardContent>
      </Card>

      {service.providerId !== uid && (
        <ServiceRequestButton serviceId={id} existingRequest={myRequest} />
      )}
    </div>
  );
}
