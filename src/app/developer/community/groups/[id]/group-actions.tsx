"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function GroupActions({ groupId, isMember }: { groupId: string; isMember: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [member, setMember] = useState(isMember);

  async function toggle() {
    setLoading(true);
    if (member) {
      await fetch(`/api/groups/${groupId}/members`, { method: "DELETE" });
      setMember(false);
    } else {
      await fetch(`/api/groups/${groupId}/members`, { method: "POST" });
      setMember(true);
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <Button size="sm" variant={member ? "outline" : "default"} onClick={toggle} disabled={loading}>
      {loading ? "..." : member ? "Chiqish" : "Qo'shilish"}
    </Button>
  );
}
