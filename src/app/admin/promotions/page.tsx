import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PromotionActions } from "./promotion-actions";

const LEVEL_LABELS: Record<string, string> = {
  INTERN: "Intern", JUNIOR: "Junior", MID: "Mid", SENIOR: "Senior", LEAD: "Lead",
};

export default async function AdminPromotionsPage() {
  const promotions = await prisma.promotionRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      developer: { select: { id: true, name: true, avatar: true, level: true } },
    },
  });

  const pending = promotions.filter((p) => p.status === "PENDING");
  const resolved = promotions.filter((p) => p.status !== "PENDING");

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Darajaga ko'tarish so'rovlari</h1>

      <div className="space-y-4">
        <h2 className="text-lg font-medium">Kutilayotganlar ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
            Kutilayotgan so'rovlar yo'q.
          </div>
        ) : (
          <div className="rounded-lg border divide-y">
            {pending.map((p) => (
              <div key={p.id} className="flex items-center gap-4 p-4">
                <Avatar src={p.developer.avatar} name={p.developer.name} size="md" />
                <div className="flex-1">
                  <div className="font-medium">{p.developer.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {LEVEL_LABELS[p.fromLevel]} → {LEVEL_LABELS[p.toLevel]}
                  </div>
                  {p.justification && (
                    <p className="text-xs text-muted-foreground mt-0.5">{p.justification}</p>
                  )}
                </div>
                <PromotionActions promotionId={p.id} />
              </div>
            ))}
          </div>
        )}
      </div>

      {resolved.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Hal qilinganlar</h2>
          <div className="rounded-lg border divide-y">
            {resolved.map((p) => (
              <div key={p.id} className="flex items-center gap-4 p-4">
                <Avatar src={p.developer.avatar} name={p.developer.name} size="sm" />
                <div className="flex-1">
                  <div className="text-sm font-medium">{p.developer.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {LEVEL_LABELS[p.fromLevel]} → {LEVEL_LABELS[p.toLevel]}
                  </div>
                </div>
                <Badge variant={p.status === "APPROVED" ? "success" : "destructive"}>
                  {p.status === "APPROVED" ? "Tasdiqlandi" : "Rad etildi"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
