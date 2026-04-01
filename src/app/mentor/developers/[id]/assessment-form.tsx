"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SCORE_CRITERIA = [
  { key: "code_quality", label: "Kod sifati" },
  { key: "communication", label: "Muloqot" },
  { key: "deadline_adherence", label: "Muddatga rioya" },
  { key: "problem_solving", label: "Muammolarni hal qilish" },
  { key: "teamwork", label: "Jamoaviy ish" },
];

export function AssessmentForm({
  developerId,
  developerName,
  currentLevel,
  hasPendingPromotion,
}: {
  developerId: string;
  developerName: string;
  currentLevel: string;
  hasPendingPromotion: boolean;
}) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState("");
  const [notes, setNotes] = useState("");
  const [goalsForNext, setGoalsForNext] = useState("");
  const [recommendPromotion, setRecommendPromotion] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({
    code_quality: 3, communication: 3, deadline_adherence: 3, problem_solving: 3, teamwork: 3,
  });

  async function submit() {
    if (!period) return;
    setLoading(true);
    await fetch("/api/mentor/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ developerId, period, scores, notes, recommendPromotion, goalsForNext }),
    });
    setLoading(false);
    setShow(false);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Yangi baholash</CardTitle>
          <Button size="sm" variant={show ? "outline" : "default"} onClick={() => setShow(!show)}>
            {show ? "Yopish" : "Baholash"}
          </Button>
        </div>
      </CardHeader>
      {show && (
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Davr *</Label>
            <Input value={period} onChange={(e) => setPeriod(e.target.value)}
              placeholder="Masalan: 2026 Q1, Mart 2026" />
          </div>

          <div className="space-y-2">
            <Label>Mezonlar bo'yicha baho (1–5)</Label>
            {SCORE_CRITERIA.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-3">
                <span className="text-sm w-48 shrink-0">{label}</span>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((n) => (
                    <button key={n} onClick={() => setScores((s) => ({ ...s, [key]: n }))}
                      className={`w-8 h-8 rounded text-sm font-medium transition-colors ${scores[key] >= n ? "bg-foreground text-background" : "bg-muted hover:bg-muted/70"}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label>Izohlar</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>

          <div className="space-y-1.5">
            <Label>Keyingi davr uchun maqsadlar</Label>
            <Textarea value={goalsForNext} onChange={(e) => setGoalsForNext(e.target.value)} rows={2} />
          </div>

          {!hasPendingPromotion && currentLevel !== "LEAD" && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={recommendPromotion}
                onChange={(e) => setRecommendPromotion(e.target.checked)}
                className="h-4 w-4" />
              <span className="text-sm">Darajaga ko'tarishni tavsiya qilish</span>
            </label>
          )}

          {hasPendingPromotion && (
            <p className="text-sm text-muted-foreground">Kutilayotgan ko'tarish so'rovi mavjud.</p>
          )}

          <Button onClick={submit} disabled={loading || !period}>
            {loading ? "..." : "Saqlash"}
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
