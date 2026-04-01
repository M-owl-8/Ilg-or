import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Mail, Phone, GitBranch, MapPin, ExternalLink } from "lucide-react";

export default async function CVPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: {
      region: true,
      metrics: true,
      portfolio: { orderBy: { createdAt: "desc" } },
      certificates: { orderBy: { issuedAt: "desc" } },
      developerProjects: {
        where: { status: "COMPLETED" },
        select: { title: true, type: true, completedAt: true },
        take: 5,
      } as never,
    },
  });

  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">CV ko'rinishi</h1>
        <Button variant="outline" size="sm" onClick={undefined}>
          PDF yuklab olish (tez kunda)
        </Button>
      </div>

      {/* CV Preview */}
      <div className="rounded-xl border bg-background p-8 space-y-6 print:border-0">
        {/* Header */}
        <div className="flex items-start gap-5 pb-6 border-b">
          <Avatar src={user.avatar} name={user.name} size="xl" />
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            {user.level && (
              <p className="text-muted-foreground font-medium mt-0.5">{user.level} Developer</p>
            )}
            {user.bio && <p className="text-sm mt-2">{user.bio}</p>}
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
              {user.email && <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{user.email}</span>}
              {user.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{user.phone}</span>}
              {user.region && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{user.region.name}</span>}
              {user.githubUrl && (
                <a href={user.githubUrl} className="flex items-center gap-1 hover:text-foreground">
                  <GitBranch className="h-3.5 w-3.5" />GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        {user.metrics && (
          <div>
            <h3 className="font-semibold mb-3">Ko'rsatkichlar</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="rounded-lg bg-muted p-3">
                <div className="text-xl font-bold">{user.metrics.completedProjects}</div>
                <div className="text-xs text-muted-foreground">Yakunlangan loyihalar</div>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <div className="text-xl font-bold">{user.metrics.onTimePercent}%</div>
                <div className="text-xs text-muted-foreground">O'z vaqtida</div>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <div className="text-xl font-bold">
                  {user.metrics.avgClientRating ? user.metrics.avgClientRating.toFixed(1) : "—"}
                </div>
                <div className="text-xs text-muted-foreground">Mijoz reytingi</div>
              </div>
            </div>
          </div>
        )}

        {/* Portfolio */}
        {user.portfolio.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Portfolio</h3>
            <div className="space-y-3">
              {user.portfolio.map((item) => (
                <div key={item.id} className="rounded-lg border p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{item.title}</span>
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      {item.projectUrl && (
                        <a href={item.projectUrl} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1 hover:text-foreground">
                          <ExternalLink className="h-3 w-3" />Demo
                        </a>
                      )}
                      {item.githubUrl && (
                        <a href={item.githubUrl} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1 hover:text-foreground">
                          <GitBranch className="h-3 w-3" />GitHub
                        </a>
                      )}
                    </div>
                  </div>
                  {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                  <div className="flex flex-wrap gap-1">
                    {(item.techTags as string[]).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certificates */}
        {user.certificates.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Sertifikatlar</h3>
            <div className="space-y-2">
              {user.certificates.map((cert) => (
                <div key={cert.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{cert.title}</span>
                  <span className="text-muted-foreground">
                    {cert.issuedBy && `${cert.issuedBy} · `}
                    {cert.issuedAt && new Date(cert.issuedAt).getFullYear()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
