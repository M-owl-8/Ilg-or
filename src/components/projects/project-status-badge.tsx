import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "blue" }> = {
  DRAFT:       { label: "Qoralama", variant: "secondary" },
  PUBLISHED:   { label: "E'lon qilingan", variant: "blue" },
  MATCHING:    { label: "Dasturchi qidirilmoqda", variant: "warning" },
  NEGOTIATION: { label: "Muzokaralar", variant: "warning" },
  IN_PROGRESS: { label: "Jarayonda", variant: "default" },
  REVIEW:      { label: "Ko'rib chiqilmoqda", variant: "blue" },
  REVISION:    { label: "Qayta ishlash", variant: "warning" },
  COMPLETED:   { label: "Yakunlangan", variant: "success" },
  CANCELLED:   { label: "Bekor qilingan", variant: "destructive" },
};

export function ProjectStatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}
