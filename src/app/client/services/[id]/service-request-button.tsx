"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface ServiceRequest {
  id: string;
  status: string;
}

export function ServiceRequestButton({
  serviceId,
  existingRequest,
}: {
  serviceId: string;
  existingRequest: ServiceRequest | null;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  if (existingRequest) {
    const statusMap: Record<string, string> = {
      PENDING: "Kutilmoqda", ACCEPTED: "Qabul qilindi",
      COMPLETED: "Yakunlangan", CANCELLED: "Bekor qilingan",
    };
    return (
      <div className="rounded-lg border p-4 flex items-center justify-between">
        <span className="text-sm">So'rovingiz holati:</span>
        <Badge variant={existingRequest.status === "ACCEPTED" ? "success" : existingRequest.status === "CANCELLED" ? "destructive" : "warning"}>
          {statusMap[existingRequest.status] ?? existingRequest.status}
        </Badge>
      </div>
    );
  }

  async function submit() {
    setLoading(true);
    const res = await fetch(`/api/services/${serviceId}/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    setLoading(false);
    if (res.ok) {
      setShowForm(false);
      router.refresh();
    }
  }

  return (
    <div>
      {showForm ? (
        <div className="space-y-3 rounded-lg border p-4">
          <h3 className="font-medium">Xizmat so'rash</h3>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="Izoh (ixtiyoriy)..." rows={3} />
          <div className="flex gap-2">
            <Button onClick={submit} disabled={loading}>{loading ? "..." : "So'rov yuborish"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Bekor</Button>
          </div>
        </div>
      ) : (
        <Button onClick={() => setShowForm(true)}>Xizmatni so'rash</Button>
      )}
    </div>
  );
}
