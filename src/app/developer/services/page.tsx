"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, X } from "lucide-react";

const CATEGORIES = ["consulting", "code_review", "mentoring", "design", "devops", "testing", "other"];
const CATEGORY_LABELS: Record<string, string> = {
  consulting: "Konsalting", code_review: "Kod tekshiruv", mentoring: "Mentoring",
  design: "Dizayn", devops: "DevOps", testing: "Test", other: "Boshqa",
};

interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  status: string;
  _count: { requests: number };
}

export default function DeveloperServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "", price: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/services?mine=true");
    if (res.ok) setServices(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function handleCreate() {
    if (!form.title || !form.description || !form.category || !form.price) {
      setError("Barcha maydonlar to'ldirilishi shart"); return;
    }
    setLoading(true);
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) { setError("Xatolik yuz berdi"); return; }
    setShowForm(false);
    setForm({ title: "", description: "", category: "", price: "" });
    setError("");
    await load();
  }

  async function toggleStatus(id: string, current: string) {
    await fetch(`/api/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: current === "ACTIVE" ? "INACTIVE" : "ACTIVE" }),
    });
    await load();
  }

  async function deleteService(id: string) {
    if (!confirm("Xizmatni o'chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mening xizmatlarim</h1>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? <X className="h-4 w-4" /> : <><Plus className="h-4 w-4" /> Xizmat qo'shish</>}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <h3 className="font-medium">Yangi xizmat</h3>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <div className="space-y-1.5">
              <Label>Sarlavha *</Label>
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Tavsif *</Label>
              <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Kategoriya *</Label>
                <Select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  <option value="">Tanlang</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Narx (USD) *</Label>
                <Input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={loading}>{loading ? "..." : "Qo'shish"}</Button>
              <Button variant="outline" onClick={() => { setShowForm(false); setError(""); }}>Bekor</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {services.length === 0 && !showForm ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <p>Hali xizmatlar qo'shilmagan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((s) => (
            <Card key={s.id}>
              <CardContent className="p-4 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{s.title}</span>
                    <Badge variant={s.status === "ACTIVE" ? "success" : "secondary"}>
                      {s.status === "ACTIVE" ? "Faol" : "Nofaol"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{s.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span>{CATEGORY_LABELS[s.category] ?? s.category}</span>
                    <span>${s.price}</span>
                    <span>{s._count.requests} ta so'rov</span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => toggleStatus(s.id, s.status)}>
                    {s.status === "ACTIVE" ? "Yopish" : "Ochish"}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => deleteService(s.id)}>
                    O'chirish
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
