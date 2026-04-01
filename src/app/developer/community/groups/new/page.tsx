"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default function NewGroupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", description: "", type: "TOPIC", privacy: "PUBLIC" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!form.name.trim()) { setError("Guruh nomi majburiy"); return; }
    setLoading(true);
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) { setError("Xatolik yuz berdi"); return; }
    const data = await res.json();
    router.push(`/developer/community/groups/${data.id}`);
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Yangi guruh yaratish</h1>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Guruh nomi *</Label>
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label>Tavsif</Label>
          <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Tur</Label>
            <Select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              <option value="TOPIC">Mavzu</option>
              <option value="REGION">Viloyat</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Maxfiylik</Label>
            <Select value={form.privacy} onChange={(e) => setForm((f) => ({ ...f, privacy: e.target.value }))}>
              <option value="PUBLIC">Ochiq</option>
              <option value="PRIVATE">Yopiq</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSubmit} disabled={loading}>{loading ? "..." : "Yaratish"}</Button>
        <Button variant="outline" onClick={() => router.back()}>Bekor</Button>
      </div>
    </div>
  );
}
