"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Bell, BellOff } from "lucide-react";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  data?: Record<string, unknown> | null;
}

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  async function load() {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const data = await res.json();
      setNotifications(data.notifications);
      setUnread(data.unreadCount);
    }
  }

  useEffect(() => { load(); }, []);

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, read: true } : n));
    setUnread((u) => Math.max(0, u - 1));
  }

  async function markAll() {
    await fetch("/api/notifications/read-all", { method: "POST" });
    setNotifications((ns) => ns.map((n) => ({ ...n, read: true })));
    setUnread(0);
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">Bildirishnomalar</h1>
          {unread > 0 && (
            <span className="rounded-full bg-red-500 text-white text-xs px-2 py-0.5">{unread}</span>
          )}
        </div>
        {unread > 0 && (
          <Button size="sm" variant="outline" onClick={markAll}>Barchasini o'qildi deb belgilash</Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <BellOff className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>Bildirishnomalar yo'q.</p>
        </div>
      ) : (
        <div className="rounded-lg border divide-y">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && markRead(n.id)}
              className={`p-4 flex gap-3 cursor-pointer hover:bg-muted/30 transition-colors ${n.read ? "opacity-60" : ""}`}
            >
              <div className="mt-0.5">
                <Bell className={`h-4 w-4 ${n.read ? "text-muted-foreground" : "text-foreground"}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-medium ${!n.read ? "" : "text-muted-foreground"}`}>{n.title}</span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(n.createdAt).toLocaleDateString("uz-UZ")}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">{n.body}</p>
              </div>
              {!n.read && (
                <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
