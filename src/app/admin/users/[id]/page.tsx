import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Pencil, Mail, Phone, MapPin } from "lucide-react";
import { UserToggleButton } from "./user-toggle-button";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin", HEAD_MENTOR: "Bosh mentor", SUB_MENTOR: "Mentor",
  DEVELOPER: "Dasturchi", CLIENT: "Mijoz",
};

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      region: true,
      metrics: true,
      clientProjects: { select: { id: true, title: true, status: true }, take: 5 },
      developerProjects: { select: { id: true, title: true, status: true }, take: 5 },
      assessmentsReceived: { orderBy: { createdAt: "desc" }, take: 3,
        include: { mentor: { select: { name: true } } } },
    },
  });

  if (!user) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/admin/users" className="text-muted-foreground hover:text-foreground text-sm">
            ← Foydalanuvchilar
          </Link>
        </div>
        <div className="flex gap-2">
          <UserToggleButton userId={user.id} isActive={user.isActive} />
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/users/${user.id}/edit`}>
              <Pencil className="h-4 w-4" /> Tahrirlash
            </Link>
          </Button>
        </div>
      </div>

      {/* Profile */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-5">
            <Avatar src={user.avatar} name={user.name} size="xl" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <Badge>{ROLE_LABELS[user.role]}</Badge>
                {user.level && <Badge variant="secondary">{user.level}</Badge>}
                {!user.isActive && <Badge variant="destructive">Bloklangan</Badge>}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {user.email && <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{user.email}</span>}
                {user.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{user.phone}</span>}
                {user.region && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{user.region.name}</span>}
              </div>
              {user.bio && <p className="text-sm">{user.bio}</p>}
              <p className="text-xs text-muted-foreground">
                Ro'yxatdan o'tgan: {new Date(user.createdAt).toLocaleDateString("uz-UZ")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics (developer only) */}
      {user.role === "DEVELOPER" && user.metrics && (
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Yakunlangan" value={user.metrics.completedProjects} />
          <StatCard label="O'z vaqtida" value={`${user.metrics.onTimePercent}%`} />
          <StatCard label="Mijoz reytingi" value={user.metrics.avgClientRating.toFixed(1)} />
          <StatCard label="Mentor ball" value={user.metrics.avgMentorScore.toFixed(1)} />
        </div>
      )}

      {/* Projects */}
      {(user.clientProjects.length > 0 || user.developerProjects.length > 0) && (
        <Card>
          <CardHeader><CardTitle>Loyihalar</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[...user.clientProjects, ...user.developerProjects].map((p) => (
              <div key={p.id} className="flex items-center justify-between">
                <span className="text-sm">{p.title}</span>
                <Badge variant="secondary">{p.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Assessments */}
      {user.assessmentsReceived.length > 0 && (
        <Card>
          <CardHeader><CardTitle>So'ngi baholashlar</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {user.assessmentsReceived.map((a) => (
              <div key={a.id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{a.period}</span>
                  <span className="text-muted-foreground">{a.mentor.name}</span>
                </div>
                {a.notes && <p className="text-muted-foreground mt-1">{a.notes}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
