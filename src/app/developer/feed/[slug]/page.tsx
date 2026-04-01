import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { ArticleComments } from "./article-comments";

function getTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") return (title as Record<string, string>).uz ?? (title as Record<string, string>).en ?? "Sarlavhasiz";
  return "Sarlavhasiz";
}

function getBody(body: unknown): string {
  if (typeof body === "string") return body;
  if (body && typeof body === "object") return (body as Record<string, string>).uz ?? (body as Record<string, string>).en ?? "";
  return "";
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();

  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: { select: { id: true, name: true, avatar: true, role: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, avatar: true } } },
      },
    },
  });

  if (!article) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/developer/feed" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Lentaga qaytish
      </Link>

      <article className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{article.category}</Badge>
          {(article.tags as string[]).map((tag: string) => (
            <Badge key={tag} variant="outline">{tag}</Badge>
          ))}
        </div>

        <h1 className="text-2xl font-bold">{getTitle(article.title)}</h1>

        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Avatar src={article.author.avatar} name={article.author.name} size="sm" />
          <span>{article.author.name}</span>
          <span>·</span>
          <span>{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString("uz-UZ") : ""}</span>
        </div>

        {article.coverImage && (
          <img src={article.coverImage} alt={getTitle(article.title)} className="w-full rounded-lg object-cover max-h-64" />
        )}

        <div className="prose prose-sm max-w-none text-sm leading-relaxed whitespace-pre-wrap">
          {getBody(article.body)}
        </div>
      </article>

      <ArticleComments
        articleId={article.id}
        comments={article.comments}
        currentUserId={session?.user.id}
      />
    </div>
  );
}
