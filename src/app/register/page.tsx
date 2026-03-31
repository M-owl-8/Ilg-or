"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { RegionCode } from "@prisma/client";

type Role = "CLIENT" | "DEVELOPER";

const REGIONS: { code: RegionCode; name: string }[] = [
  { code: "TASHKENT_CITY", name: "Toshkent shahri" },
  { code: "TASHKENT_REGION", name: "Toshkent viloyati" },
  { code: "SAMARKAND", name: "Samarqand" },
  { code: "BUKHARA", name: "Buxoro" },
  { code: "NAVOI", name: "Navoiy" },
  { code: "KASHKADARYA", name: "Qashqadaryo" },
  { code: "SURKHANDARYA", name: "Surxondaryo" },
  { code: "JIZZAKH", name: "Jizzax" },
  { code: "SIRDARYA", name: "Sirdaryo" },
  { code: "FERGANA", name: "Farg'ona" },
  { code: "ANDIJAN", name: "Andijon" },
  { code: "NAMANGAN", name: "Namangan" },
  { code: "KHOREZM", name: "Xorazm" },
  { code: "KARAKALPAKSTAN", name: "Qoraqalpog'iston" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<Role | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    regionCode: "" as RegionCode | "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!role || !form.regionCode) return;

    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, role }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Xatolik yuz berdi");
      return;
    }

    router.push("/login?registered=1");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-sm rounded-xl border bg-background shadow-sm p-8 space-y-6">
        <div className="text-center">
          <Link href="/" className="text-xl font-bold">Ilg'or</Link>
          <h1 className="text-lg font-semibold mt-4">Ro'yxatdan o'tish</h1>
          <div className="flex items-center justify-center gap-2 mt-2">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`h-1.5 w-8 rounded-full transition-colors ${
                  s <= step ? "bg-foreground" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-center text-muted-foreground">Rolni tanlang</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => { setRole("CLIENT"); setStep(2); }}
                className={`rounded-lg border p-4 text-left hover:bg-muted transition-colors ${
                  role === "CLIENT" ? "border-foreground" : ""
                }`}
              >
                <div className="font-medium">Mijoz</div>
                <div className="text-xs text-muted-foreground mt-1">
                  G'oyam bor, dasturchi kerak
                </div>
              </button>
              <button
                onClick={() => { setRole("DEVELOPER"); setStep(2); }}
                className={`rounded-lg border p-4 text-left hover:bg-muted transition-colors ${
                  role === "DEVELOPER" ? "border-foreground" : ""
                }`}
              >
                <div className="font-medium">Dasturchi</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Loyihalar ustida ishlaman
                </div>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Ism familiya</label>
              <input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                required
                placeholder="Alisher Navoi"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="example@mail.com"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Telefon</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="+998901234567"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Viloyat</label>
              <select
                value={form.regionCode}
                onChange={(e) => update("regionCode", e.target.value)}
                required
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/20 bg-background"
              >
                <option value="">Tanlang...</option>
                {REGIONS.map((r) => (
                  <option key={r.code} value={r.code}>{r.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Parol</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                required
                minLength={8}
                placeholder="Kamida 8 belgi"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 rounded-md bg-red-50 px-3 py-2">{error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 rounded-md border py-2 text-sm font-medium hover:bg-muted"
              >
                Orqaga
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-md bg-foreground text-background py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "..." : "Ro'yxatdan o'tish"}
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-sm text-muted-foreground">
          Hisobingiz bormi?{" "}
          <Link href="/login" className="font-medium hover:underline">Kirish</Link>
        </p>
      </div>
    </div>
  );
}
