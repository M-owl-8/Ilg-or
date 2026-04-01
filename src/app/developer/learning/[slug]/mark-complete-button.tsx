"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export function MarkCompleteButton({ sectionId, completed }: { sectionId: string; completed: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(completed);

  async function mark() {
    setLoading(true);
    await fetch(`/api/sections/${sectionId}/complete`, { method: "POST" });
    setLoading(false);
    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
        <CheckCircle2 className="h-4 w-4" /> Bajarildi
      </div>
    );
  }

  return (
    <Button size="sm" variant="outline" onClick={mark} disabled={loading}>
      {loading ? "..." : "Bajarildi deb belgilash"}
    </Button>
  );
}
