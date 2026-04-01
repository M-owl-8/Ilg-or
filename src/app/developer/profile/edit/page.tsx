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

export default function DeveloperProfileEditPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", bio: "", phone: "", githubUrl: "", regionCode: "" });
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
          githubUrl: data.githubUrl ?? "",
          regionCode: data.region?.code ?? "",
        });
      });
  }, []);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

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
    if (!res.ok) { setError("Xatolik yuz berdi"); return; }
    router.push("/developer/profile");
    router.refresh();
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Profilni tahrirlash</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Ism familiya</Label>
          <Input value={form.name} onChange={(e) => update("name", e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label>Bio</Label>
          <Textarea value={form.bio} onChange={(e) => update("bio", e.target.value)} placeholder="O'zingiz haqida..." rows={4} />
        </div>
        <div className="space-y-1.5">
          <Label>Telefon</Label>
          <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+998901234567" />
        </div>
        <div className="space-y-1.5">
          <Label>GitHub URL</Label>
          <Input value={form.githubUrl} onChange={(e) => update("githubUrl", e.target.value)} placeholder="https://github.com/username" />
        </div>
        <div className="space-y-1.5">
          <Label>Viloyat</Label>
          <Select value={form.regionCode} onChange={(e) => update("regionCode", e.target.value)}>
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
