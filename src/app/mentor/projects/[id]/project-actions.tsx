"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface Project {
  id: string;
  status: string;
}

export function MentorProjectActions({
  project,
  mentorId,
  assignDeveloperId,
  compact = false,
}: {
  project: Project;
  mentorId: string;
  assignDeveloperId?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function changeStatus(status: string, note?: string) {
    setLoading(true);
    await fetch(`/api/projects/${project.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note }),
    });
    setLoading(false);
    router.refresh();
  }

  async function assignDeveloper() {
    if (!assignDeveloperId) return;
    setLoading(true);
    await fetch(`/api/projects/${project.id}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ developerId: assignDeveloperId }),
    });
    setLoading(false);
    router.refresh();
  }

  if (compact && assignDeveloperId) {
    return (
      <Button size="sm" onClick={assignDeveloper} disabled={loading}>
        Tayinlash
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2 items-end">
      {project.status === "PUBLISHED" && (
        <Button size="sm" onClick={() => changeStatus("MATCHING")} disabled={loading}>
          Dasturchi qidirish
        </Button>
      )}
      {project.status === "MATCHING" && (
        <p className="text-sm text-muted-foreground">Qiziqishlar ro'yxatidan tayinlang ↓</p>
      )}
    </div>
  );
}
