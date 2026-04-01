import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { ArrowRight } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  SAAS: "SaaS", MOBILE_APP: "Mobil ilova", WEBSITE: "Veb-sayt",
  PORTAL: "Portal", MULTI_PLATFORM: "Ko'p platformali",
};

export default async function DeveloperProjectsPage() {
  const session = await auth();
  const uid = session!.user.id;
  const regionId = session!.user.regionId;

  const [myProjects, available] = await Promise.all([
    prisma.project.findMany({
      where: { developerId: uid },
      orderBy: { updatedAt: "desc" },
      include: { client: { select: { name: true } }, region: { select: { name: true } } },
    }),
    prisma.project.findMany({
      where: {
        status: "PUBLISHED",
        regionId: regionId ?? undefined,
        developerId: null,
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        client: { select: { name: true } },
        region: { select: { name: true } },
        _count: { select: { interests: true } },
      },
    }),
  ]);

  return (
    <div className="max-w-3xl space-y-8">
      {myProjects.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Mening loyihalarim</h2>
          {myProjects.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium truncate">{p.title}</span>
                    <ProjectStatusBadge status={p.status} />
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {TYPE_LABELS[p.type] ?? p.type} · {p.client.name}
                  </p>
                  {p.status === "IN_PROGRESS" && (
                    <div className="mt-2 h-1.5 w-full max-w-xs bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-foreground rounded-full" style={{ width: `${p.progress}%` }} />
                    </div>
                  )}
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link href={`/developer/projects/${p.id}`}><ArrowRight className="h-4 w-4" /></Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Mavjud loyihalar</h2>
        {available.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
            Hozirda yangi loyihalar yo'q.
          </div>
        ) : (
          <div className="space-y-3">
            {available.map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{p.title}</div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {TYPE_LABELS[p.type] ?? p.type} · {p.region.name}
                    </p>
                    {(p.estimatedPriceMin || p.estimatedPriceMax) && (
                      <p className="text-sm mt-1">
                        ${p.estimatedPriceMin ?? "?"} – ${p.estimatedPriceMax ?? "?"}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {p._count.interests} ta qiziqish
                    </p>
                  </div>
                  <Button asChild size="sm">
                    <Link href={`/developer/projects/${p.id}`}>Ko'rish</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
