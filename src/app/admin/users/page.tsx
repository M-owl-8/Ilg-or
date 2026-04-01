import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin", HEAD_MENTOR: "Bosh mentor", SUB_MENTOR: "Mentor",
  DEVELOPER: "Dasturchi", CLIENT: "Mijoz",
};
const ROLE_VARIANTS: Record<string, "default" | "secondary" | "blue" | "success" | "warning"> = {
  ADMIN: "default", HEAD_MENTOR: "warning", SUB_MENTOR: "blue",
  DEVELOPER: "success", CLIENT: "secondary",
};

interface SearchParams { role?: string; search?: string; page?: string; }

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const limit = 20;

  const where = {
    ...(sp.role ? { role: sp.role as never } : {}),
    ...(sp.search
      ? { OR: [
          { name: { contains: sp.search, mode: "insensitive" as const } },
          { email: { contains: sp.search, mode: "insensitive" as const } },
        ]}
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true, name: true, email: true, role: true, level: true,
        isActive: true, createdAt: true, avatar: true,
        region: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  const pages = Math.ceil(total / limit);
  const roles = ["ADMIN", "HEAD_MENTOR", "SUB_MENTOR", "DEVELOPER", "CLIENT"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Foydalanuvchilar</h1>
        <span className="text-sm text-muted-foreground">{total} ta jami</span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/users"
          className={`rounded-full border px-3 py-1 text-sm transition-colors ${!sp.role ? "bg-foreground text-background" : "hover:bg-muted"}`}>
          Barchasi
        </Link>
        {roles.map((r) => (
          <Link key={r} href={`/admin/users?role=${r}`}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${sp.role === r ? "bg-foreground text-background" : "hover:bg-muted"}`}>
            {ROLE_LABELS[r]}
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Foydalanuvchi</th>
              <th className="text-left px-4 py-3 font-medium">Rol</th>
              <th className="text-left px-4 py-3 font-medium">Viloyat</th>
              <th className="text-left px-4 py-3 font-medium">Holat</th>
              <th className="text-left px-4 py-3 font-medium">Sana</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={user.avatar} name={user.name} size="sm" />
                    <div>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-xs text-muted-foreground">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={ROLE_VARIANTS[user.role]}>{ROLE_LABELS[user.role]}</Badge>
                  {user.level && <span className="ml-1 text-xs text-muted-foreground">{user.level}</span>}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{user.region?.name ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge variant={user.isActive ? "success" : "destructive"}>
                    {user.isActive ? "Faol" : "Bloklangan"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(user.createdAt).toLocaleDateString("uz-UZ")}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/users/${user.id}`}
                    className="text-xs underline text-muted-foreground hover:text-foreground">
                    Ko'rish
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p}
              href={`/admin/users?${sp.role ? `role=${sp.role}&` : ""}page=${p}`}
              className={`h-8 w-8 rounded flex items-center justify-center text-sm border transition-colors ${p === page ? "bg-foreground text-background" : "hover:bg-muted"}`}>
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
