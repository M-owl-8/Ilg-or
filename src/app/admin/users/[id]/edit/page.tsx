"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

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

export default function AdminUserEditPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState({ name: "", role: "", level: "", regionCode: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((u) => setForm({
        name: u.name ?? "",
        role: u.role ?? "",
        level: u.level ?? "",
        regionCode: u.region?.code ?? "",
      }));
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        role: form.role || undefined,
        level: form.level || undefined,
        regionCode: form.regionCode || undefined,
      }),
    });
    setLoading(false);
    router.push(`/admin/users/${id}`);
    router.refresh();
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Foydalanuvchini tahrirlash</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Ism familiya</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label>Rol</Label>
          <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="ADMIN">Admin</option>
            <option value="HEAD_MENTOR">Bosh mentor</option>
            <option value="SUB_MENTOR">Mentor</option>
            <option value="DEVELOPER">Dasturchi</option>
            <option value="CLIENT">Mijoz</option>
          </Select>
        </div>
        {form.role === "DEVELOPER" && (
          <div className="space-y-1.5">
            <Label>Daraja</Label>
            <Select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              <option value="">Tanlang</option>
              {["INTERN", "JUNIOR", "MID", "SENIOR", "LEAD"].map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </Select>
          </div>
        )}
        <div className="space-y-1.5">
          <Label>Viloyat</Label>
          <Select value={form.regionCode} onChange={(e) => setForm({ ...form, regionCode: e.target.value })}>
            <option value="">Tanlang...</option>
            {REGIONS.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
          </Select>
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>Bekor qilish</Button>
          <Button type="submit" disabled={loading}>{loading ? "Saqlanmoqda..." : "Saqlash"}</Button>
        </div>
      </form>
    </div>
  );
}
