import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, ChevronRight } from "lucide-react";

function getTitle(title: unknown): string {
  if (typeof title === "string") return title;
  if (title && typeof title === "object") return (title as Record<string, string>).uz ?? (title as Record<string, string>).en ?? "—";
  return "—";
}

type SectionWithChildren = {
  id: string;
  title: unknown;
  slug: string;
  type: string;
  children: SectionWithChildren[];
};

function SectionTree({ section, depth = 0 }: { section: SectionWithChildren; depth?: number }) {
  return (
    <div>
      <div className={`flex items-center gap-2 py-1.5 hover:bg-muted/30 rounded px-2 ${depth > 0 ? "ml-" + (depth * 4) : ""}`}
        style={{ paddingLeft: `${depth * 1.25 + 0.5}rem` }}>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-sm flex-1">{getTitle(section.title)}</span>
        <span className="text-xs text-muted-foreground">{section.slug}</span>
        <Link href={`/admin/knowledge/${section.id}/edit`} className="text-xs underline text-muted-foreground hover:text-foreground ml-2">
          Tahrirlash
        </Link>
      </div>
      {section.children.map((child) => (
        <SectionTree key={child.id} section={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default async function AdminKnowledgePage() {
  const sections = await prisma.section.findMany({
    where: { parentId: null },
    orderBy: [{ type: "asc" }, { order: "asc" }],
    include: {
      children: {
        orderBy: { order: "asc" },
        include: { children: { orderBy: { order: "asc" } } },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bilimlar bazasi va o'quv yo'li</h1>
        <Button asChild size="sm">
          <Link href="/admin/knowledge/new"><Plus className="h-4 w-4" /> Yangi bo'lim</Link>
        </Button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          Hali bo'limlar qo'shilmagan.
        </div>
      ) : (
        <div className="rounded-lg border divide-y">
          {sections.map((s) => (
            <SectionTree key={s.id} section={s as unknown as SectionWithChildren} />
          ))}
        </div>
      )}
    </div>
  );
}
