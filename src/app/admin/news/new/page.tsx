"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const CATEGORIES = ["news", "tutorial", "announcement", "career", "technology"];

export default function AdminNewArticlePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    titleUz: "", titleEn: "",
    slug: "",
    bodyUz: "", bodyEn: "",
    category: "",
    tags: "",
    coverImage: "",
    status: "DRAFT",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function autoSlug(title: string) {
    return title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 80);
  }

  async function handleSubmit() {
    if (!form.titleUz || !form.slug || !form.bodyUz || !form.category) {
      setError("Sarlavha (uz), slug, matn va kategoriya majburiy"); return;
    }
    setLoading(true);
    const res = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: { uz: form.titleUz, en: form.titleEn },
        slug: form.slug,
        body: { uz: form.bodyUz, en: form.bodyEn },
        category: form.category,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        coverImage: form.coverImage || undefined,
        status: form.status,
      }),
    });
    setLoading(false);
    if (!res.ok) { setError("Xatolik yuz berdi"); return; }
    router.push("/admin/news");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Yangi maqola</h1>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Sarlavha (UZ) *</Label>
            <Input value={form.titleUz} onChange={(e) => { set("titleUz", e.target.value); if (!form.slug) set("slug", autoSlug(e.target.value)); }} />
          </div>
          <div className="space-y-1.5">
            <Label>Sarlavha (EN)</Label>
            <Input value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Slug *</Label>
          <Input value={form.slug} onChange={(e) => set("slug", e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Kategoriya *</Label>
            <Select value={form.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">Tanlang</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Holat</Label>
            <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
              <option value="DRAFT">Qoralama</option>
              <option value="PUBLISHED">E'lon qilish</option>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Matn (UZ) *</Label>
          <Textarea value={form.bodyUz} onChange={(e) => set("bodyUz", e.target.value)} rows={8} />
        </div>
        <div className="space-y-1.5">
          <Label>Matn (EN)</Label>
          <Textarea value={form.bodyEn} onChange={(e) => set("bodyEn", e.target.value)} rows={4} />
        </div>

        <div className="space-y-1.5">
          <Label>Teglar (vergul bilan)</Label>
          <Input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="javascript, react, ..." />
        </div>

        <div className="space-y-1.5">
          <Label>Muqova rasm URL</Label>
          <Input value={form.coverImage} onChange={(e) => set("coverImage", e.target.value)} />
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSubmit} disabled={loading}>{loading ? "..." : "Saqlash"}</Button>
        <Button variant="outline" onClick={() => router.back()}>Bekor</Button>
      </div>
    </div>
  );
}
