"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

export default function ClientProfileEditPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", bio: "", phone: "", regionCode: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((data) => {
        setForm({
          name: data.name ?? "",
          bio: data.bio ?? "",
          phone: data.phone ?? "",
          regionCode: data.region?.code ?? "",
        });
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Xatolik yuz berdi");
      return;
    }
    router.push("/client/profile");
    router.refresh();
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Profilni tahrirlash</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Ism familiya</Label>
          <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="O'zingiz haqida..." rows={3} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Telefon</Label>
          <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998901234567" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="region">Viloyat</Label>
          <Select id="region" value={form.regionCode} onChange={(e) => setForm({ ...form, regionCode: e.target.value })}>
            <option value="">Tanlang...</option>
            {REGIONS.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
          </Select>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>Bekor qilish</Button>
          <Button type="submit" disabled={loading}>{loading ? "Saqlanmoqda..." : "Saqlash"}</Button>
        </div>
      </form>
    </div>
  );
}
