import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import { GroupActions } from "./group-actions";

export default async function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const uid = session!.user.id;

  const group = await prisma.group.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, name: true, avatar: true } },
      members: {
        orderBy: { joinedAt: "asc" },
        include: { user: { select: { id: true, name: true, avatar: true, level: true } } },
      },
    },
  });

  if (!group) notFound();

  const membership = group.members.find((m) => m.userId === uid);
  const isAdmin = membership?.role === "ADMIN";

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{group.name}</h1>
            <Badge variant="secondary">{group.type === "TOPIC" ? "Mavzu" : "Viloyat"}</Badge>
            {group.privacy === "PRIVATE" && <Badge variant="outline">Yopiq</Badge>}
          </div>
          <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span>{group.members.length} a'zo</span>
          </div>
          {group.description && <p className="text-sm mt-2">{group.description}</p>}
        </div>
        <GroupActions groupId={id} isMember={!!membership} />
      </div>

      <Card>
        <CardHeader><CardTitle>A'zolar ({group.members.length})</CardTitle></CardHeader>
        <CardContent className="divide-y">
          {group.members.map(({ user, role, joinedAt }) => (
            <div key={user.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <Avatar src={user.avatar} name={user.name} size="sm" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{user.name}</span>
                  {role === "ADMIN" && <Badge variant="blue" className="text-xs">Admin</Badge>}
                </div>
                {user.level && <span className="text-xs text-muted-foreground">{user.level}</span>}
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(joinedAt).toLocaleDateString("uz-UZ")}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
