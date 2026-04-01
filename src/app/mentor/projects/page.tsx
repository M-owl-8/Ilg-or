import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowRight } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  SAAS: "SaaS", MOBILE_APP: "Mobil ilova", WEBSITE: "Veb-sayt",
  PORTAL: "Portal", MULTI_PLATFORM: "Ko'p platformali",
};

export default async function MentorProjectsPage() {
  const session = await auth();
  const regionId = session!.user.regionId;

  const projects = await prisma.project.findMany({
    where: { regionId: regionId ?? undefined },
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { name: true } },
      developer: { select: { name: true } },
      region: { select: { name: true } },
      _count: { select: { interests: true } },
    },
  });

  const active = projects.filter((p) => ["PUBLISHED", "MATCHING", "NEGOTIATION", "IN_PROGRESS", "REVIEW", "REVISION"].includes(p.status));
  const completed = projects.filter((p) => ["COMPLETED", "CANCELLED"].includes(p.status));

  function ProjectCard({ p }: { p: typeof projects[0] }) {
    return (
      <Card>
        <CardContent className="flex items-center gap-4 p-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium truncate">{p.title}</span>
              <ProjectStatusBadge status={p.status} />
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {TYPE_LABELS[p.type] ?? p.type} · {p.client.name}
              {p.developer && ` → ${p.developer.name}`}
            </p>
            {p.status === "PUBLISHED" && (
              <p className="text-xs text-muted-foreground mt-0.5">{p._count.interests} ta qiziqish</p>
            )}
          </div>
          <Button asChild size="sm" variant="ghost">
            <Link href={`/mentor/projects/${p.id}`}><ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Viloyat loyihalari</h1>
      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Faol ({active.length})</TabsTrigger>
          <TabsTrigger value="completed">Yakunlangan ({completed.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="active">
          {active.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
              Faol loyihalar yo'q.
            </div>
          ) : (
            <div className="space-y-3 mt-4">
              {active.map((p) => <ProjectCard key={p.id} p={p} />)}
            </div>
          )}
        </TabsContent>
        <TabsContent value="completed">
          <div className="space-y-3 mt-4">
            {completed.map((p) => <ProjectCard key={p.id} p={p} />)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
