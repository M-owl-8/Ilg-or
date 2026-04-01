import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Pencil, Mail, Phone, MapPin, Calendar } from "lucide-react";

export default async function ClientProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: {
      region: true,
      clientProjects: {
        select: { id: true, status: true },
      },
      ratingsReceived: {
        select: { score: true },
      },
    },
  });

  if (!user) return null;

  const completed = user.clientProjects.filter((p) => p.status === "COMPLETED").length;
  const active = user.clientProjects.filter(
    (p) => !["DRAFT", "COMPLETED", "CANCELLED"].includes(p.status)
  ).length;
  const avgRating =
    user.ratingsReceived.length > 0
      ? (user.ratingsReceived.reduce((s, r) => s + r.score, 0) / user.ratingsReceived.length).toFixed(1)
      : "—";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mening profilim</h1>
        <Button asChild size="sm" variant="outline">
          <Link href="/client/profile/edit">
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
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <Badge variant="secondary">Mijoz</Badge>
              </div>
              {user.bio && <p className="text-sm text-muted-foreground">{user.bio}</p>}
              <div className="flex flex-wrap gap-4 pt-2 text-sm text-muted-foreground">
                {user.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {user.email}
                  </span>
                )}
                {user.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {user.phone}
                  </span>
                )}
                {user.region && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {user.region.name}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(user.createdAt).toLocaleDateString("uz-UZ", {
                    year: "numeric",
                    month: "long",
                  })}
                  dan beri
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Jami loyihalar" value={user.clientProjects.length} />
        <StatCard label="Faol loyihalar" value={active} />
        <StatCard label="Yakunlangan" value={completed} />
      </div>

      {/* Rating */}
      {user.ratingsReceived.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Reyting</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">{avgRating}</span>
              <span className="text-muted-foreground">/ 5</span>
              <span className="text-sm text-muted-foreground ml-2">
                ({user.ratingsReceived.length} ta baholash)
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
