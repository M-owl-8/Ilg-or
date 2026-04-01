"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

export default function EditPortfolioPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState({ title: "", description: "", projectUrl: "", githubUrl: "" });
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/user/portfolio")
      .then((r) => r.json())
      .then((items: { id: string; title: string; description: string; projectUrl: string; githubUrl: string; techTags: string[] }[]) => {
        const item = items.find((i) => i.id === id);
        if (item) {
          setForm({ title: item.title, description: item.description ?? "", projectUrl: item.projectUrl ?? "", githubUrl: item.githubUrl ?? "" });
          setTags(item.techTags ?? []);
        }
      });
  }, [id]);

  function addTag() {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags((p) => [...p, t]);
    setTagInput("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/user/portfolio/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, techTags: tags }),
    });
    router.push("/developer/profile/portfolio");
    router.refresh();
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Portfolio tahrirlash</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Loyiha nomi *</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label>Tavsif</Label>
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
        </div>
        <div className="space-y-1.5">
          <Label>Demo URL</Label>
          <Input value={form.projectUrl} onChange={(e) => setForm({ ...form, projectUrl: e.target.value })} type="url" />
        </div>
        <div className="space-y-1.5">
          <Label>GitHub URL</Label>
          <Input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} type="url" />
        </div>
        <div className="space-y-1.5">
          <Label>Texnologiyalar</Label>
          <div className="flex gap-2">
            <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} />
            <Button type="button" variant="outline" onClick={addTag}>Qo'sh</Button>
          </div>
          <div className="flex flex-wrap gap-1 pt-1">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                {tag}
                <button type="button" onClick={() => setTags((p) => p.filter((t) => t !== tag))}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>Bekor qilish</Button>
          <Button type="submit" disabled={loading}>{loading ? "Saqlanmoqda..." : "Saqlash"}</Button>
        </div>
      </form>
    </div>
  );
}
