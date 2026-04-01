"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { UserMinus } from "lucide-react";

export function RemoveMemberButton({ memberId, userId }: { memberId: string; userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleRemove() {
    if (!confirm("Sub-mentorni jamoadan chiqarishni tasdiqlaysizmi?")) return;
    setLoading(true);
    await fetch(`/api/mentor/team/${memberId}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  return (
    <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:text-red-600"
      onClick={handleRemove} disabled={loading}>
      <UserMinus className="h-4 w-4" />
    </Button>
  );
}
