import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, UserMinus } from "lucide-react";
import { RemoveMemberButton } from "./remove-member-button";

export default async function MentorTeamPage() {
  const session = await auth();
  if (session?.user.role !== "HEAD_MENTOR") redirect("/mentor/dashboard");

  const team = await prisma.mentorTeam.findFirst({
    where: { headMentorId: session.user.id },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true, name: true, email: true, avatar: true, isActive: true, createdAt: true,
            },
          },
        },
        orderBy: { joinedAt: "asc" },
      },
      region: true,
    },
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mening jamoam</h1>
          {team?.region && (
            <p className="text-sm text-muted-foreground mt-0.5">{team.region.name}</p>
          )}
        </div>
        <Button asChild size="sm">
          <Link href="/mentor/team/add">
            <Plus className="h-4 w-4" /> Sub-mentor qo'shish
          </Link>
        </Button>
      </div>

      {!team || team.members.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <p>Hali sub-mentor yo'q.</p>
          <Button asChild className="mt-4" size="sm">
            <Link href="/mentor/team/add">Birinchi sub-mentorni qo'shish</Link>
          </Button>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Sub-mentorlar ({team.members.length})</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {team.members.map(({ user, id: memberId, joinedAt }) => (
              <div key={memberId} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <Avatar src={user.avatar} name={user.name} size="md" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{user.name}</span>
                    {!user.isActive && <Badge variant="destructive">Bloklangan</Badge>}
                  </div>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                  <div className="text-xs text-muted-foreground">
                    Qo'shilgan: {new Date(joinedAt).toLocaleDateString("uz-UZ")}
                  </div>
                </div>
                <RemoveMemberButton memberId={memberId} userId={user.id} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
