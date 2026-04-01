"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Project {
  id: string;
  status: string;
  clientId: string;
}

export function DeveloperProjectActions({
  project,
  userId,
  isInterested,
  isAssigned,
  hasRated,
  pendingNegId,
}: {
  project: Project;
  userId: string;
  isInterested: boolean;
  isAssigned: boolean;
  hasRated: boolean;
  pendingNegId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showNeg, setShowNeg] = useState(false);
  const [negDate, setNegDate] = useState("");
  const [showProgress, setShowProgress] = useState(false);
  const [progressVal, setProgressVal] = useState(50);
  const [showRate, setShowRate] = useState(false);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");

  async function toggleInterest() {
    setLoading(true);
    if (isInterested) {
      await fetch(`/api/projects/${project.id}/interest`, { method: "DELETE" });
    } else {
      await fetch(`/api/projects/${project.id}/interest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: "" }),
      });
    }
    setLoading(false);
    router.refresh();
  }

  async function changeStatus(status: string) {
    setLoading(true);
    await fetch(`/api/projects/${project.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLoading(false);
    router.refresh();
  }

  async function proposeNeg() {
    if (!negDate) return;
    setLoading(true);
    await fetch(`/api/projects/${project.id}/negotiate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposedDate: negDate }),
    });
    setLoading(false);
    setShowNeg(false);
    router.refresh();
  }

  async function respondNeg(action: "accept" | "reject") {
    if (!pendingNegId) return;
    setLoading(true);
    await fetch(`/api/projects/${project.id}/negotiate/${pendingNegId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setLoading(false);
    router.refresh();
  }

  async function updateProgress() {
    setLoading(true);
    await fetch(`/api/projects/${project.id}/progress`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress: progressVal }),
    });
    setLoading(false);
    setShowProgress(false);
    router.refresh();
  }

  async function submitRating() {
    setLoading(true);
    await fetch(`/api/projects/${project.id}/rate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score, comment }),
    });
    setLoading(false);
    setShowRate(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2 items-end">
      {project.status === "PUBLISHED" && (
        <Button size="sm" variant={isInterested ? "outline" : "default"} onClick={toggleInterest} disabled={loading}>
          {isInterested ? "Qiziqish bekor" : "Qiziqish bildirish"}
        </Button>
      )}

      {pendingNegId && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => respondNeg("accept")} disabled={loading}>Qabul</Button>
          <Button size="sm" variant="outline" onClick={() => respondNeg("reject")} disabled={loading}>Rad</Button>
        </div>
      )}

      {isAssigned && project.status === "NEGOTIATION" && !pendingNegId && (
        <>
          {showNeg ? (
            <div className="flex gap-2 items-center">
              <Input type="date" value={negDate} onChange={(e) => setNegDate(e.target.value)} className="w-40" />
              <Button size="sm" onClick={proposeNeg} disabled={loading || !negDate}>Taklif</Button>
              <Button size="sm" variant="outline" onClick={() => setShowNeg(false)}>Bekor</Button>
            </div>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setShowNeg(true)}>Muddat taklif qilish</Button>
          )}
        </>
      )}

      {isAssigned && project.status === "IN_PROGRESS" && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => changeStatus("REVIEW")} disabled={loading}>Ko'rib chiqishga yuborish</Button>
          {showProgress ? (
            <div className="flex gap-2 items-center">
              <input type="range" min={0} max={100} value={progressVal}
                onChange={(e) => setProgressVal(parseInt(e.target.value))} className="w-20" />
              <span className="text-sm w-8">{progressVal}%</span>
              <Button size="sm" onClick={updateProgress} disabled={loading}>Yangilash</Button>
            </div>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setShowProgress(true)}>Progres</Button>
          )}
        </div>
      )}

      {isAssigned && project.status === "REVISION" && (
        <Button size="sm" onClick={() => changeStatus("REVIEW")} disabled={loading}>Ko'rib chiqishga yuborish</Button>
      )}

      {isAssigned && project.status === "COMPLETED" && !hasRated && (
        <>
          {showRate ? (
            <div className="space-y-2 w-64">
              <div className="flex gap-1">
                {[1,2,3,4,5].map((s) => (
                  <button key={s} onClick={() => setScore(s)}
                    className={`text-xl ${s <= score ? "text-yellow-400" : "text-muted-foreground"}`}>★</button>
                ))}
              </div>
              <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Izoh (ixtiyoriy)" />
              <div className="flex gap-2">
                <Button size="sm" onClick={submitRating} disabled={loading}>Baholash</Button>
                <Button size="sm" variant="outline" onClick={() => setShowRate(false)}>Bekor</Button>
              </div>
            </div>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setShowRate(true)}>Mijozni baholash</Button>
          )}
        </>
      )}
    </div>
  );
}
