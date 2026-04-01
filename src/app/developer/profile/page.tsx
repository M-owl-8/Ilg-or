import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Pencil, GitBranch, MapPin, Mail, ExternalLink, FileText, Award } from "lucide-react";

const LEVEL_COLORS: Record<string, "secondary" | "blue" | "success" | "warning" | "default"> = {
  INTERN: "secondary",
  JUNIOR: "blue",
  MID: "success",
  SENIOR: "warning",
  LEAD: "default",
};

export default async function DeveloperProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: {
      region: true,
      metrics: true,
      portfolio: { orderBy: { createdAt: "desc" }, take: 4 },
      certificates: { orderBy: { issuedAt: "desc" }, take: 4 },
    },
  });

  if (!user) return null;

  const level = user.level ?? "INTERN";

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mening profilim</h1>
        <Button asChild size="sm" variant="outline">
          <Link href="/developer/profile/edit">
            <Pencil className="h-4 w-4" />
            Tahrirlash
          </Link>
        </Button>
      </div>

      {/* Profile card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-5">
            <Avatar src={user.avatar} name={user.name} size="xl" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <Badge variant={LEVEL_COLORS[level]}>{level}</Badge>
              </div>
              {user.bio && <p className="text-sm text-muted-foreground">{user.bio}</p>}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {user.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {user.email}
                  </span>
                )}
                {user.region && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {user.region.name}
                  </span>
                )}
                {user.githubUrl && (
                  <a href={user.githubUrl} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 hover:text-foreground transition-colors">
                    <GitBranch className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Yakunlangan" value={user.metrics?.completedProjects ?? 0} />
        <StatCard label="O'z vaqtida" value={`${user.metrics?.onTimePercent ?? 0}%`} />
        <StatCard label="Mijoz reytingi" value={user.metrics?.avgClientRating ? user.metrics.avgClientRating.toFixed(1) : "—"} />
        <StatCard label="Mentor ball" value={user.metrics?.avgMentorScore ? user.metrics.avgMentorScore.toFixed(1) : "—"} />
      </div>

      {/* Portfolio preview */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Portfolio</h2>
          <Button asChild size="sm" variant="ghost">
            <Link href="/developer/profile/portfolio">
              <ExternalLink className="h-4 w-4" /> Barchasi
            </Link>
          </Button>
        </div>
        {user.portfolio.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground text-sm">
            Portfolio bo'sh.{" "}
            <Link href="/developer/profile/portfolio/add" className="underline">Qo'shish</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {user.portfolio.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="font-medium text-sm">{item.title}</div>
                {item.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                )}
                <div className="flex flex-wrap gap-1 mt-2">
                  {(item.techTags as string[]).slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Certificates preview */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Sertifikatlar</h2>
          <Button asChild size="sm" variant="ghost">
            <Link href="/developer/profile/certificates">
              <Award className="h-4 w-4" /> Barchasi
            </Link>
          </Button>
        </div>
        {user.certificates.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground text-sm">
            Sertifikat yo'q.{" "}
            <Link href="/developer/profile/certificates" className="underline">Qo'shish</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {user.certificates.map((cert) => (
              <div key={cert.id} className="flex items-center gap-3 rounded-lg border p-3">
                <Award className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <div className="text-sm font-medium">{cert.title}</div>
                  {cert.issuedBy && (
                    <div className="text-xs text-muted-foreground">{cert.issuedBy}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CV link */}
      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/developer/profile/cv">
            <FileText className="h-4 w-4" /> CV ko'rish / yuklab olish
          </Link>
        </Button>
      </div>
    </div>
  );
}
