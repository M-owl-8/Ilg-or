"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface UserData {
  name: string;
  email?: string | null;
}

export function SettingsPage({ user }: { user: UserData }) {
  const [name, setName] = useState(user.name);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  async function saveProfile() {
    setLoading(true);
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setLoading(false);
    setProfileMsg(res.ok ? "Saqlandi!" : "Xatolik yuz berdi");
    setTimeout(() => setProfileMsg(""), 3000);
  }

  async function changePassword() {
    if (newPw !== confirmPw) { setPwMsg("Parollar mos kelmaydi"); return; }
    if (newPw.length < 8) { setPwMsg("Parol kamida 8 ta belgi bo'lishi kerak"); return; }
    setLoading(true);
    const res = await fetch("/api/user/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
    });
    setLoading(false);
    if (res.ok) {
      setPwMsg("Parol o'zgartirildi!");
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } else {
      const d = await res.json();
      setPwMsg(d.error ?? "Xatolik yuz berdi");
    }
    setTimeout(() => setPwMsg(""), 4000);
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Sozlamalar</h1>

      <Card>
        <CardHeader><CardTitle>Asosiy ma'lumotlar</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Ism</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {user.email && (
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={user.email} disabled className="opacity-60" />
            </div>
          )}
          {profileMsg && <p className={`text-sm ${profileMsg.includes("Saqlandi") ? "text-green-600" : "text-red-600"}`}>{profileMsg}</p>}
          <Button onClick={saveProfile} disabled={loading}>Saqlash</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Parolni o'zgartirish</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Joriy parol</Label>
            <Input type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Yangi parol</Label>
            <Input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Yangi parolni tasdiqlang</Label>
            <Input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
          </div>
          {pwMsg && <p className={`text-sm ${pwMsg.includes("o'zgartirildi") ? "text-green-600" : "text-red-600"}`}>{pwMsg}</p>}
          <Button onClick={changePassword} disabled={loading || !currentPw || !newPw || !confirmPw}>
            Parolni o'zgartirish
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
