"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Avatar } from "@/components/ui/avatar";

const REGIONS = [
  { code: "TASHKENT_CITY", name: "Toshkent shahri" },
  { code: "TASHKENT_REGION", name: "Toshkent viloyati" },
  { code: "SAMARKAND", name: "Samarqand viloyati" },
  { code: "BUKHARA", name: "Buxoro viloyati" },
  { code: "NAVOI", name: "Navoiy viloyati" },
  { code: "KASHKADARYA", name: "Qashqadaryo viloyati" },
  { code: "SURKHANDARYA", name: "Surxondaryo viloyati" },
  { code: "JIZZAKH", name: "Jizzax viloyati" },
  { code: "SIRDARYA", name: "Sirdaryo viloyati" },
  { code: "FERGANA", name: "Farg'ona viloyati" },
  { code: "ANDIJAN", name: "Andijon viloyati" },
  { code: "NAMANGAN", name: "Namangan viloyati" },
  { code: "KHOREZM", name: "Xorazm viloyati" },
  { code: "KARAKALPAKSTAN", name: "Qoraqalpog'iston Respublikasi" },
];

interface User { id: string; name: string; email: string; avatar?: string; role: string; }

export default function AssignHeadMentorPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({ userId: "", regionCode: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/admin/users?role=DEVELOPER&page=1")
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/mentors/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      setSuccess("Bosh mentor muvaffaqiyatli tayinlandi!");
      setForm({ userId: "", regionCode: "" });
    }
  }

  const selectedUser = users.find((u) => u.id === form.userId);

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Bosh mentor tayinlash</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Foydalanuvchini HEAD_MENTOR roliga o'tkazib, viloyatga tayinlaydi
        </p>
      </div>

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Foydalanuvchi</Label>
          <Select value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} required>
            <option value="">Tanlang...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name} — {u.email}</option>
            ))}
          </Select>
          {selectedUser && (
            <div className="flex items-center gap-2 mt-1 p-2 rounded-md bg-muted">
              <Avatar src={selectedUser.avatar} name={selectedUser.name} size="sm" />
              <span className="text-sm">{selectedUser.name}</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Viloyat</Label>
          <Select value={form.regionCode} onChange={(e) => setForm({ ...form, regionCode: e.target.value })} required>
            <option value="">Tanlang...</option>
            {REGIONS.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
          </Select>
        </div>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>Bekor qilish</Button>
          <Button type="submit" disabled={loading || !form.userId || !form.regionCode}>
            {loading ? "Tayinlanmoqda..." : "Tayinlash"}
          </Button>
        </div>
      </form>
    </div>
  );
}
