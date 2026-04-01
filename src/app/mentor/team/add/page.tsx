"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";

interface User { id: string; name: string; email: string; avatar?: string; }

export default function AddSubMentorPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (search.length < 2) { setResults([]); return; }
    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}&role=DEVELOPER`);
      const data = await res.json();
      setResults(data.users ?? []);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  async function handleAdd(userId: string) {
    setLoading(true);
    const res = await fetch("/api/mentor/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setLoading(false);
    if (res.ok) {
      setSuccess("Sub-mentor muvaffaqiyatli qo'shildi!");
      setSearch("");
      setResults([]);
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Sub-mentor qo'shish</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Dasturchi topib, sub-mentor sifatida jamoaga qo'shing
        </p>
      </div>

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          {success}
          <button className="ml-2 underline" onClick={() => router.push("/mentor/team")}>
            Jamoaga qaytish
          </button>
        </div>
      )}

      <div className="space-y-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism yoki email bo'yicha qidiring..."
        />
        {results.length > 0 && (
          <div className="rounded-lg border divide-y">
            {results.map((user) => (
              <div key={user.id} className="flex items-center gap-3 p-3">
                <Avatar src={user.avatar} name={user.name} size="sm" />
                <div className="flex-1">
                  <div className="text-sm font-medium">{user.name}</div>
                  <div className="text-xs text-muted-foreground">{user.email}</div>
                </div>
                <Button size="sm" onClick={() => handleAdd(user.id)} disabled={loading}>
                  Qo'shish
                </Button>
              </div>
            ))}
          </div>
        )}
        {search.length >= 2 && results.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">Natija topilmadi</p>
        )}
      </div>

      <Button variant="outline" onClick={() => router.back()}>← Orqaga</Button>
    </div>
  );
}
