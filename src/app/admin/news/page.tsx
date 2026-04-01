import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

function getTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") return (title as Record<string, string>).uz ?? (title as Record<string, string>).en ?? "—";
  return "—";
}

export default async function AdminNewsPage() {
  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      _count: { select: { comments: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Maqolalar ({articles.length})</h1>
        <Button asChild size="sm">
          <Link href="/admin/news/new"><Plus className="h-4 w-4" /> Yangi maqola</Link>
        </Button>
      </div>

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Sarlavha</th>
              <th className="text-left px-4 py-3 font-medium">Kategoriya</th>
              <th className="text-left px-4 py-3 font-medium">Muallif</th>
              <th className="text-left px-4 py-3 font-medium">Holat</th>
              <th className="text-left px-4 py-3 font-medium">Izohlar</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {articles.map((a) => (
              <tr key={a.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{getTitle(a.title)}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.category}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.author.name}</td>
                <td className="px-4 py-3">
                  <Badge variant={a.status === "PUBLISHED" ? "success" : "secondary"}>
                    {a.status === "PUBLISHED" ? "E'lon qilingan" : "Qoralama"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{a._count.comments}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/news/${a.id}/edit`} className="text-xs underline text-muted-foreground hover:text-foreground">
                    Tahrirlash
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
