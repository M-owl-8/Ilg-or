"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Award, Trash2, Plus, X } from "lucide-react";

interface Cert { id: string; title: string; issuedBy?: string; issuedAt?: string; }

export default function CertificatesPage() {
  const [certs, setCerts] = useState<Cert[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: "", issuedBy: "", issuedAt: "" });
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/user/certificates");
    setCerts(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/user/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setAdding(false);
    setForm({ title: "", issuedBy: "", issuedAt: "" });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/user/certificates/${id}`, { method: "DELETE" });
    setCerts((p) => p.filter((c) => c.id !== id));
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Sertifikatlar</h1>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Qo'shish
        </Button>
      </div>

      {adding && (
        <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium text-sm">Yangi sertifikat</span>
            <button onClick={() => setAdding(false)}><X className="h-4 w-4" /></button>
          </div>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="space-y-1">
              <Label>Nomi *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="AWS Solutions Architect" />
            </div>
            <div className="space-y-1">
              <Label>Kim tomonidan</Label>
              <Input value={form.issuedBy} onChange={(e) => setForm({ ...form, issuedBy: e.target.value })} placeholder="Amazon Web Services" />
            </div>
            <div className="space-y-1">
              <Label>Sana</Label>
              <Input type="date" value={form.issuedAt} onChange={(e) => setForm({ ...form, issuedAt: e.target.value })} />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAdding(false)}>Bekor</Button>
              <Button type="submit" size="sm" disabled={loading}>{loading ? "..." : "Saqlash"}</Button>
            </div>
          </form>
        </div>
      )}

      {certs.length === 0 && !adding && (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground text-sm">
          Sertifikat yo'q. Yuqoridagi tugma orqali qo'shing.
        </div>
      )}

      <div className="space-y-2">
        {certs.map((cert) => (
          <div key={cert.id} className="flex items-center gap-3 rounded-lg border p-3">
            <Award className="h-5 w-5 text-muted-foreground shrink-0" />
            <div className="flex-1">
              <div className="font-medium text-sm">{cert.title}</div>
              <div className="text-xs text-muted-foreground">
                {cert.issuedBy && <span>{cert.issuedBy}</span>}
                {cert.issuedBy && cert.issuedAt && " · "}
                {cert.issuedAt && <span>{new Date(cert.issuedAt).toLocaleDateString("uz-UZ")}</span>}
              </div>
            </div>
            <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 shrink-0"
              onClick={() => handleDelete(cert.id)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
