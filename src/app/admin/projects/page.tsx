import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";

const TYPE_LABELS: Record<string, string> = {
  SAAS: "SaaS", MOBILE_APP: "Mobil", WEBSITE: "Web",
  PORTAL: "Portal", MULTI_PLATFORM: "Multi",
};

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const limit = 25;
  const where = sp.status ? { status: sp.status as never } : {};

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        client: { select: { name: true } },
        developer: { select: { name: true } },
        region: { select: { name: true } },
      },
    }),
    prisma.project.count({ where }),
  ]);

  const statuses = ["DRAFT", "PUBLISHED", "MATCHING", "NEGOTIATION", "IN_PROGRESS", "REVIEW", "REVISION", "COMPLETED", "CANCELLED"];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Loyihalar ({total})</h1>

      <div className="flex gap-2 flex-wrap">
        <Link href="/admin/projects"
          className={`text-sm px-3 py-1 rounded-full border transition-colors ${!sp.status ? "bg-foreground text-background border-foreground" : "hover:bg-muted"}`}>
          Barchasi
        </Link>
        {statuses.map((s) => (
          <Link key={s} href={`/admin/projects?status=${s}`}
            className={`text-sm px-3 py-1 rounded-full border transition-colors ${sp.status === s ? "bg-foreground text-background border-foreground" : "hover:bg-muted"}`}>
            {s}
          </Link>
        ))}
      </div>

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Loyiha</th>
              <th className="text-left px-4 py-3 font-medium">Tur</th>
              <th className="text-left px-4 py-3 font-medium">Mijoz</th>
              <th className="text-left px-4 py-3 font-medium">Dasturchi</th>
              <th className="text-left px-4 py-3 font-medium">Viloyat</th>
              <th className="text-left px-4 py-3 font-medium">Holat</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-muted/30">
                <td className="px-4 py-3">
                  <Link href={`/mentor/projects/${p.id}`} className="hover:underline font-medium">
                    {p.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{TYPE_LABELS[p.type] ?? p.type}</td>
                <td className="px-4 py-3">{p.client.name}</td>
                <td className="px-4 py-3">{p.developer?.name ?? <span className="text-muted-foreground">—</span>}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.region.name}</td>
                <td className="px-4 py-3"><ProjectStatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total > limit && (
        <div className="flex gap-2 justify-end">
          {page > 1 && (
            <Link href={`/admin/projects?page=${page - 1}${sp.status ? `&status=${sp.status}` : ""}`}
              className="text-sm underline">← Oldingi</Link>
          )}
          <span className="text-sm text-muted-foreground">{page} / {Math.ceil(total / limit)}</span>
          {page < Math.ceil(total / limit) && (
            <Link href={`/admin/projects?page=${page + 1}${sp.status ? `&status=${sp.status}` : ""}`}
              className="text-sm underline">Keyingi →</Link>
          )}
        </div>
      )}
    </div>
  );
}
