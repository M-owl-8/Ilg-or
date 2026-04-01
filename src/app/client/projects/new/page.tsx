"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const TYPES = [
  { value: "SAAS", label: "SaaS — Obuna asosidagi platforma" },
  { value: "MOBILE_APP", label: "Mobil ilova" },
  { value: "WEBSITE", label: "Veb-sayt" },
  { value: "PORTAL", label: "Portal / Boshqaruv paneli" },
  { value: "MULTI_PLATFORM", label: "Ko'p platformali yechim" },
];

const STEPS = [
  "Asosiy ma'lumot",
  "Tavsif",
  "Xususiyatlar",
  "Narx",
  "Muddat",
  "Texnik talablar",
  "Ko'rib chiqish",
];

interface FormState {
  title: string;
  type: string;
  description: string;
  features: string[];
  estimatedPriceMin: string;
  estimatedPriceMax: string;
  deadline: string;
  techStack: string;
  notes: string;
}

export default function NewProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [featureInput, setFeatureInput] = useState("");

  const [form, setForm] = useState<FormState>({
    title: "",
    type: "",
    description: "",
    features: [],
    estimatedPriceMin: "",
    estimatedPriceMax: "",
    deadline: "",
    techStack: "",
    notes: "",
  });

  function set(key: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function addFeature() {
    if (!featureInput.trim()) return;
    setForm((f) => ({ ...f, features: [...f.features, featureInput.trim()] }));
    setFeatureInput("");
  }

  function removeFeature(i: number) {
    setForm((f) => ({ ...f, features: f.features.filter((_, idx) => idx !== i) }));
  }

  async function handleNext() {
    setError("");
    // Step 0 creates the project
    if (step === 0) {
      if (!form.title || !form.type) { setError("Sarlavha va tur majburiy"); return; }
      setLoading(true);
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title, type: form.type }),
      });
      setLoading(false);
      if (!res.ok) { setError("Xatolik yuz berdi"); return; }
      const data = await res.json();
      setProjectId(data.id);
      setStep(1);
      return;
    }

    // Save wizard step data for steps 1-5
    if (projectId && step >= 1 && step <= 5) {
      const stepData: Record<number, object> = {
        1: { description: form.description },
        2: { features: form.features },
        3: { estimatedPriceMin: form.estimatedPriceMin, estimatedPriceMax: form.estimatedPriceMax },
        4: { deadline: form.deadline },
        5: { techStack: form.techStack, notes: form.notes },
      };
      await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wizardStep: step,
          wizardData: stepData[step],
          ...(step === 1 && { description: form.description }),
          ...(step === 2 && { features: form.features }),
          ...(step === 3 && {
            estimatedPriceMin: form.estimatedPriceMin ? parseFloat(form.estimatedPriceMin) : undefined,
            estimatedPriceMax: form.estimatedPriceMax ? parseFloat(form.estimatedPriceMax) : undefined,
          }),
          ...(step === 4 && { deadline: form.deadline || undefined }),
        }),
      });
    }

    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    }
  }

  async function handlePublish() {
    if (!projectId) return;
    setLoading(true);
    await fetch(`/api/projects/${projectId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PUBLISHED", note: "Klient tomonidan e'lon qilindi" }),
    });
    setLoading(false);
    router.push(`/client/projects/${projectId}`);
  }

  async function handleSaveDraft() {
    if (!projectId) return;
    router.push(`/client/projects/${projectId}`);
  }

  const isFinal = step === STEPS.length - 1;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Yangi loyiha</h1>
        <div className="flex gap-1 mt-3">
          {STEPS.map((s, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-foreground" : "bg-muted"}`}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          {step + 1}/{STEPS.length} — {STEPS[step]}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {step === 0 && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Loyiha sarlavhasi *</Label>
            <Input value={form.title} onChange={(e) => set("title", e.target.value)}
              placeholder="Masalan: Online ta'lim platformasi" />
          </div>
          <div className="space-y-1.5">
            <Label>Loyiha turi *</Label>
            <Select value={form.type} onChange={(e) => set("type", e.target.value)}>
              <option value="">Turini tanlang</option>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-1.5">
          <Label>Loyiha tavsifi</Label>
          <Textarea value={form.description} onChange={(e) => set("description", e.target.value)}
            placeholder="Loyihangizni batafsil tasvirlab bering..." rows={6} />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <Label>Asosiy xususiyatlar</Label>
          <div className="flex gap-2">
            <Input value={featureInput} onChange={(e) => setFeatureInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())}
              placeholder="Xususiyat kiriting, Enter bosing" />
            <Button type="button" variant="outline" onClick={addFeature}>Qo'shish</Button>
          </div>
          {form.features.length > 0 && (
            <ul className="space-y-1">
              {form.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="flex-1 rounded border px-3 py-1.5 bg-muted/30">{f}</span>
                  <button onClick={() => removeFeature(i)} className="text-muted-foreground hover:text-red-500 text-xs">✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <Label>Taxminiy narx (USD)</Label>
          <div className="flex gap-3 items-center">
            <Input type="number" value={form.estimatedPriceMin} onChange={(e) => set("estimatedPriceMin", e.target.value)}
              placeholder="Minimal" />
            <span className="text-muted-foreground">—</span>
            <Input type="number" value={form.estimatedPriceMax} onChange={(e) => set("estimatedPriceMax", e.target.value)}
              placeholder="Maksimal" />
          </div>
          <p className="text-xs text-muted-foreground">Aniq narx dasturchi bilan muzokara orqali belgilanadi.</p>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-1.5">
          <Label>Kutilayotgan muddat</Label>
          <Input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
          <p className="text-xs text-muted-foreground mt-1">Aniq muddat dasturchi bilan kelishiladi.</p>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Texnologiyalar (ixtiyoriy)</Label>
            <Input value={form.techStack} onChange={(e) => set("techStack", e.target.value)}
              placeholder="React, Node.js, PostgreSQL..." />
          </div>
          <div className="space-y-1.5">
            <Label>Qo'shimcha izohlar</Label>
            <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)}
              placeholder="Boshqa muhim talablar..." rows={4} />
          </div>
        </div>
      )}

      {isFinal && (
        <div className="rounded-lg border p-4 space-y-2">
          <h3 className="font-medium">Ko'rib chiqish</h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-muted-foreground">Sarlavha</dt><dd>{form.title}</dd>
            <dt className="text-muted-foreground">Tur</dt><dd>{TYPES.find(t => t.value === form.type)?.label}</dd>
            {form.description && <><dt className="text-muted-foreground">Tavsif</dt><dd className="truncate">{form.description}</dd></>}
            {form.features.length > 0 && <><dt className="text-muted-foreground">Xususiyatlar</dt><dd>{form.features.length} ta</dd></>}
            {form.estimatedPriceMin && <><dt className="text-muted-foreground">Narx</dt><dd>${form.estimatedPriceMin}–${form.estimatedPriceMax}</dd></>}
            {form.deadline && <><dt className="text-muted-foreground">Muddat</dt><dd>{new Date(form.deadline).toLocaleDateString("uz-UZ")}</dd></>}
          </dl>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        {step > 0 && (
          <Button variant="outline" onClick={() => setStep((s) => s - 1)}>← Orqaga</Button>
        )}
        {!isFinal ? (
          <Button onClick={handleNext} disabled={loading}>
            {loading ? "..." : step === 0 ? "Boshlash →" : "Keyingisi →"}
          </Button>
        ) : (
          <>
            <Button onClick={handlePublish} disabled={loading}>
              {loading ? "..." : "E'lon qilish"}
            </Button>
            <Button variant="outline" onClick={handleSaveDraft} disabled={loading}>
              Qoralama sifatida saqlash
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
