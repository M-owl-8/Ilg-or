import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Code2 } from "lucide-react";

const LEVEL_LABELS: Record<string, string> = {
  INTERN: "Intern", JUNIOR: "Junior", MID: "Mid", SENIOR: "Senior", LEAD: "Lead",
};

export default async function MentorDevelopersPage() {
  const session = await auth();
  const regionId = session!.user.regionId;

  const developers = await prisma.user.findMany({
    where: {
      role: "DEVELOPER",
      regionId: regionId ?? undefined,
      isActive: true,
    },
    orderBy: { name: "asc" },
    include: {
      metrics: true,
      _count: { select: { developerProjects: true } },
    },
  });

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Dasturchilar ({developers.length})</h1>

      {developers.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <Code2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>Viloyatda dasturchilar yo'q.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {developers.map((dev) => (
            <Card key={dev.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar src={dev.avatar} name={dev.name} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{dev.name}</span>
                    {dev.level && (
                      <Badge variant="secondary">{LEVEL_LABELS[dev.level] ?? dev.level}</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground mt-0.5">
                    {dev._count.developerProjects} ta loyiha
                    {dev.metrics && ` · ⭐ ${dev.metrics.avgClientRating.toFixed(1)} · ${dev.metrics.completedProjects} yakunlangan`}
                  </div>
                </div>
                <Link href={`/mentor/developers/${dev.id}`}
                  className="p-1.5 rounded hover:bg-muted transition-colors">
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
