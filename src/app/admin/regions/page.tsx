import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function AdminRegionsPage() {
  const regions = await prisma.region.findMany({
    orderBy: { name: "asc" },
    include: {
      mentorTeam: {
        include: { headMentor: { select: { name: true, email: true } } },
      },
      _count: { select: { users: true, projects: true } },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Viloyatlar</h1>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Viloyat</th>
              <th className="text-left px-4 py-3 font-medium">Bosh mentor</th>
              <th className="text-left px-4 py-3 font-medium">Foydalanuvchilar</th>
              <th className="text-left px-4 py-3 font-medium">Loyihalar</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {regions.map((region) => (
              <tr key={region.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{region.name}</td>
                <td className="px-4 py-3">
                  {region.mentorTeam?.headMentor ? (
                    <div>
                      <div>{region.mentorTeam.headMentor.name}</div>
                      <div className="text-xs text-muted-foreground">{region.mentorTeam.headMentor.email}</div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Badge variant="warning">Tayinlanmagan</Badge>
                      <Link href="/admin/users/mentors/assign"
                        className="text-xs underline text-muted-foreground hover:text-foreground">
                        Tayinlash
                      </Link>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">{region._count.users}</td>
                <td className="px-4 py-3">{region._count.projects}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/users?regionId=${region.id}`}
                    className="text-xs underline text-muted-foreground hover:text-foreground">
                    Ko'rish
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
