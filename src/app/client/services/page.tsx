import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Zap } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  consulting: "Konsalting",
  code_review: "Kod tekshiruv",
  mentoring: "Mentoring",
  design: "Dizayn",
  devops: "DevOps",
  testing: "Test",
  other: "Boshqa",
};

export default async function ClientServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const where: Record<string, unknown> = { status: "ACTIVE" };
  if (sp.category) where.category = sp.category;

  const services = await prisma.service.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      provider: { select: { id: true, name: true, avatar: true, level: true } },
      _count: { select: { requests: true } },
    },
  });

  const categories = Object.keys(CATEGORY_LABELS);

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Dasturchilar xizmatlari</h1>

      <div className="flex gap-2 flex-wrap">
        <Link href="/client/services"
          className={`text-sm px-3 py-1 rounded-full border transition-colors ${!sp.category ? "bg-foreground text-background border-foreground" : "hover:bg-muted"}`}>
          Barchasi
        </Link>
        {categories.map((c) => (
          <Link key={c} href={`/client/services?category=${c}`}
            className={`text-sm px-3 py-1 rounded-full border transition-colors ${sp.category === c ? "bg-foreground text-background border-foreground" : "hover:bg-muted"}`}>
            {CATEGORY_LABELS[c]}
          </Link>
        ))}
      </div>

      {services.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <Zap className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>Hozircha xizmatlar yo'q.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map((s) => (
            <Link key={s.id} href={`/client/services/${s.id}`}>
              <Card className="h-full hover:border-foreground/30 transition-colors">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Avatar src={s.provider.avatar} name={s.provider.name} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{s.provider.name}</div>
                      {s.provider.level && (
                        <Badge variant="secondary" className="text-xs mt-0.5">{s.provider.level}</Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium">{s.title}</div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{s.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{CATEGORY_LABELS[s.category] ?? s.category}</Badge>
                    <span className="font-semibold text-sm">${s.price}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
