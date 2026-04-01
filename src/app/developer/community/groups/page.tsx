import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Users } from "lucide-react";

export default async function GroupsPage() {
  const session = await auth();
  const uid = session!.user.id;

  const [groups, myMemberships] = await Promise.all([
    prisma.group.findMany({
      where: { privacy: "PUBLIC" },
      orderBy: { createdAt: "desc" },
      include: {
        creator: { select: { id: true, name: true } },
        _count: { select: { members: true } },
      },
    }),
    prisma.groupMember.findMany({
      where: { userId: uid },
      select: { groupId: true },
    }),
  ]);

  const joinedIds = new Set(myMemberships.map((m) => m.groupId));

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Guruhlar</h1>
        <Button asChild size="sm">
          <Link href="/developer/community/groups/new">
            <Plus className="h-4 w-4" /> Yangi guruh
          </Link>
        </Button>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>Hali guruhlar yo'q.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {groups.map((g) => (
            <Card key={g.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/developer/community/groups/${g.id}`} className="font-medium hover:underline">
                      {g.name}
                    </Link>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Badge variant="secondary" className="text-xs">{g.type === "TOPIC" ? "Mavzu" : "Viloyat"}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                        <Users className="h-3 w-3" /> {g._count.members}
                      </span>
                    </div>
                  </div>
                  {joinedIds.has(g.id) ? (
                    <Badge variant="success">A'zo</Badge>
                  ) : (
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/developer/community/groups/${g.id}`}>Ko'rish</Link>
                    </Button>
                  )}
                </div>
                {g.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{g.description}</p>
                )}
                <p className="text-xs text-muted-foreground">Yaratuvchi: {g.creator.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
