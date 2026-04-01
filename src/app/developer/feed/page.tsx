import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { MessageSquare } from "lucide-react";

function getTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") return (title as Record<string, string>).uz ?? (title as Record<string, string>).en ?? "Sarlavhasiz";
  return "Sarlavhasiz";
}

const CATEGORY_LABELS: Record<string, string> = {
  news: "Yangiliklar",
  tutorial: "Qo'llanma",
  announcement: "E'lon",
  career: "Martaba",
  technology: "Texnologiya",
};

export default async function DeveloperFeedPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = parseInt(sp.page ?? "1");
  const limit = 15;

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (sp.category) where.category = sp.category;

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.article.count({ where }),
  ]);

  const categories = ["news", "tutorial", "announcement", "career", "technology"];

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Yangiliklar va qo'llanmalar</h1>

      <div className="flex gap-2 flex-wrap">
        <Link href="/developer/feed"
          className={`text-sm px-3 py-1 rounded-full border transition-colors ${!sp.category ? "bg-foreground text-background border-foreground" : "hover:bg-muted"}`}>
          Barchasi
        </Link>
        {categories.map((c) => (
          <Link key={c} href={`/developer/feed?category=${c}`}
            className={`text-sm px-3 py-1 rounded-full border transition-colors ${sp.category === c ? "bg-foreground text-background border-foreground" : "hover:bg-muted"}`}>
            {CATEGORY_LABELS[c] ?? c}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          Hozircha maqolalar yo'q.
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-4 flex gap-4">
                {a.coverImage && (
                  <img src={a.coverImage} alt="" className="h-20 w-32 object-cover rounded shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary">{CATEGORY_LABELS[a.category] ?? a.category}</Badge>
                  </div>
                  <Link href={`/developer/feed/${a.slug}`} className="font-medium hover:underline line-clamp-2">
                    {getTitle(a.title)}
                  </Link>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Avatar src={a.author.avatar} name={a.author.name} size="sm" />
                      <span>{a.author.name}</span>
                    </div>
                    <span>{a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("uz-UZ") : ""}</span>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      <span>{a._count.comments}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {total > limit && (
        <div className="flex gap-2 justify-end">
          {page > 1 && <Link href={`/developer/feed?page=${page - 1}${sp.category ? `&category=${sp.category}` : ""}`} className="text-sm underline">← Oldingi</Link>}
          <span className="text-sm text-muted-foreground">{page} / {Math.ceil(total / limit)}</span>
          {page < Math.ceil(total / limit) && <Link href={`/developer/feed?page=${page + 1}${sp.category ? `&category=${sp.category}` : ""}`} className="text-sm underline">Keyingi →</Link>}
        </div>
      )}
    </div>
  );
}
