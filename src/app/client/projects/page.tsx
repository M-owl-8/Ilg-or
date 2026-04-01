import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { Plus, ArrowRight } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  SAAS: "SaaS",
  MOBILE_APP: "Mobil ilova",
  WEBSITE: "Veb-sayt",
  PORTAL: "Portal",
  MULTI_PLATFORM: "Ko'p platformali",
};

export default async function ClientProjectsPage() {
  const session = await auth();
  const projects = await prisma.project.findMany({
    where: { clientId: session!.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      developer: { select: { id: true, name: true, avatar: true } },
      region: { select: { name: true } },
    },
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mening loyihalarim</h1>
        <Button asChild size="sm">
          <Link href="/client/projects/new">
            <Plus className="h-4 w-4" /> Yangi loyiha
          </Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <p>Hali loyihalar yo'q.</p>
          <Button asChild className="mt-4" size="sm">
            <Link href="/client/projects/new">Birinchi loyihani yarating</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium truncate">{p.title}</span>
                    <ProjectStatusBadge status={p.status} />
                  </div>
                  <div className="text-sm text-muted-foreground mt-0.5">
                    {TYPE_LABELS[p.type] ?? p.type} · {p.region.name}
                    {p.developer && ` · ${p.developer.name}`}
                  </div>
                  {p.status === "IN_PROGRESS" && (
                    <div className="mt-2 h-1.5 w-full max-w-xs bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-foreground rounded-full" style={{ width: `${p.progress}%` }} />
                    </div>
                  )}
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link href={`/client/projects/${p.id}`}>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
