import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, CheckCircle2, ChevronRight } from "lucide-react";

function getTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") return (title as Record<string, string>).uz ?? (title as Record<string, string>).en ?? "Sarlavhasiz";
  return "Sarlavhasiz";
}

export default async function DeveloperLearningPage() {
  const session = await auth();
  const uid = session!.user.id;

  const [sections, progressRecords] = await Promise.all([
    prisma.section.findMany({
      where: { parentId: null, type: "LEARNING_PATH" },
      orderBy: { order: "asc" },
      include: {
        children: {
          orderBy: { order: "asc" },
          include: { children: { orderBy: { order: "asc" } } },
        },
      },
    }),
    prisma.learningProgress.findMany({
      where: { userId: uid, completed: true },
    }),
  ]);

  const completedIds = new Set(progressRecords.map((p) => p.sectionId));

  function countAll(s: typeof sections[0]): number {
    let count = 1;
    for (const c of s.children) count += countAll(c as typeof sections[0]);
    return count;
  }

  function countCompleted(s: typeof sections[0]): number {
    let count = completedIds.has(s.id) ? 1 : 0;
    for (const c of s.children) count += countCompleted(c as typeof sections[0]);
    return count;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">O'rganish yo'li</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Bosqichma-bosqich rivojlanish uchun o'quv materiallari
        </p>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>O'quv materiallar hali qo'shilmagan.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => {
            const total = countAll(section) - 1; // exclude section itself
            const completed = countCompleted(section);
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <Card key={section.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-base">{getTitle(section.title)}</CardTitle>
                    <Badge variant={pct === 100 ? "success" : "secondary"}>
                      {completed}/{total}
                    </Badge>
                  </div>
                  {total > 0 && (
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-foreground rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1">
                    {section.children.map((child) => (
                      <Link key={child.id} href={`/developer/learning/${child.slug}`}
                        className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted/50 transition-colors">
                        {completedIds.has(child.id) ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                        ) : (
                          <div className="h-4 w-4 rounded-full border-2 border-muted-foreground shrink-0" />
                        )}
                        <span className="text-sm flex-1">{getTitle(child.title)}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
