import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { MarkCompleteButton } from "./mark-complete-button";

function getTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") return (title as Record<string, string>).uz ?? (title as Record<string, string>).en ?? "Sarlavhasiz";
  return "Sarlavhasiz";
}

function renderContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (content && typeof content === "object") return (content as Record<string, string>).uz ?? (content as Record<string, string>).en ?? "";
  return "";
}

export default async function LearningSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  const uid = session!.user.id;

  const section = await prisma.section.findFirst({
    where: { slug },
    include: {
      parent: {
        include: {
          children: { orderBy: { order: "asc" } },
        },
      },
      children: { orderBy: { order: "asc" } },
    },
  });

  if (!section) notFound();

  const progress = await prisma.learningProgress.findUnique({
    where: { userId_sectionId: { userId: uid, sectionId: section.id } },
  });

  const isCompleted = progress?.completed ?? false;

  // Previous/next navigation
  const siblings = section.parent?.children ?? [];
  const idx = siblings.findIndex((s) => s.id === section.id);
  const prev = idx > 0 ? siblings[idx - 1] : null;
  const next = idx < siblings.length - 1 ? siblings[idx + 1] : null;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/developer/learning" className="hover:text-foreground">O'rganish</Link>
        {section.parent && (
          <>
            <span>/</span>
            <span>{getTitle(section.parent.title)}</span>
          </>
        )}
      </div>

      <div className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold">{getTitle(section.title)}</h1>
        <MarkCompleteButton sectionId={section.id} completed={isCompleted} />
      </div>

      {isCompleted && (
        <div className="flex items-center gap-2 text-green-600 text-sm">
          <CheckCircle2 className="h-4 w-4" /> Yakunlangan
        </div>
      )}

      {section.content && (
        <Card>
          <CardContent className="p-6 prose prose-sm max-w-none">
            <div dangerouslySetInnerHTML={{ __html: renderContent(section.content).replace(/\n/g, "<br/>") }} />
          </CardContent>
        </Card>
      )}

      {section.children.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-medium">Bu bo'limdagi mavzular</h2>
          {section.children.map((child) => (
            <Link key={child.id} href={`/developer/learning/${child.slug}`}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border hover:bg-muted/50 transition-colors">
              <span className="text-sm flex-1">{getTitle(child.title)}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          ))}
        </div>
      )}

      <div className="flex justify-between pt-4 border-t">
        {prev ? (
          <Button asChild variant="outline" size="sm">
            <Link href={`/developer/learning/${prev.slug}`}>
              <ArrowLeft className="h-4 w-4" /> {getTitle(prev.title)}
            </Link>
          </Button>
        ) : <div />}
        {next && (
          <Button asChild size="sm">
            <Link href={`/developer/learning/${next.slug}`}>
              {getTitle(next.title)} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
