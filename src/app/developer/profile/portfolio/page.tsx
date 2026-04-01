"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Pencil, Trash2, ExternalLink, GitBranch } from "lucide-react";

interface PortfolioItem {
  id: string;
  title: string;
  description?: string;
  projectUrl?: string;
  githubUrl?: string;
  techTags: string[];
  createdAt: string;
}

export default function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/user/portfolio");
    const data = await res.json();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: string) {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/user/portfolio/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Portfolio</h1>
        <Button asChild size="sm">
          <Link href="/developer/profile/portfolio/add">
            <Plus className="h-4 w-4" /> Qo'shish
          </Link>
        </Button>
      </div>

      {loading && <p className="text-muted-foreground text-sm">Yuklanmoqda...</p>}

      {!loading && items.length === 0 && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-muted-foreground">Hali portfolio yo'q.</p>
          <Button asChild className="mt-4" size="sm">
            <Link href="/developer/profile/portfolio/add">Birinchi loyihani qo'shish</Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="pt-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{item.title}</h3>
                <div className="flex gap-1 shrink-0">
                  <Button asChild size="icon" variant="ghost" className="h-7 w-7">
                    <Link href={`/developer/profile/portfolio/${item.id}/edit`}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:text-red-600"
                    onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              {item.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
              )}
              <div className="flex flex-wrap gap-1">
                {item.techTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
              <div className="flex gap-3 text-sm">
                {item.projectUrl && (
                  <a href={item.projectUrl} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
                    <ExternalLink className="h-3.5 w-3.5" /> Demo
                  </a>
                )}
                {item.githubUrl && (
                  <a href={item.githubUrl} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
                    <GitBranch className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
