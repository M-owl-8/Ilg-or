"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Comment {
  id: string;
  content: string;
  createdAt: string | Date;
  user: { id: string; name: string; avatar?: string | null };
}

export function ArticleComments({
  articleId,
  comments: initial,
  currentUserId,
}: {
  articleId: string;
  comments: Comment[];
  currentUserId?: string;
}) {
  const router = useRouter();
  const [comments, setComments] = useState(initial);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!text.trim() || !currentUserId) return;
    setLoading(true);
    const res = await fetch(`/api/articles/${articleId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text.trim() }),
    });
    setLoading(false);
    if (res.ok) {
      const comment = await res.json();
      setComments((c) => [...c, comment]);
      setText("");
    }
  }

  return (
    <div className="space-y-4 border-t pt-6">
      <h2 className="font-semibold">Izohlar ({comments.length})</h2>

      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-2">
            <Avatar src={c.user.avatar} name={c.user.name} size="sm" />
            <div className="flex-1 rounded-lg bg-muted/40 px-3 py-2">
              <div className="text-xs font-medium mb-0.5">{c.user.name}</div>
              <p className="text-sm">{c.content}</p>
            </div>
          </div>
        ))}
      </div>

      {currentUserId ? (
        <div className="space-y-2">
          <Textarea value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Izoh qoldiring..." rows={3} />
          <Button size="sm" onClick={submit} disabled={loading || !text.trim()}>
            Yuborish
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Izoh qoldirish uchun tizimga kiring.</p>
      )}
    </div>
  );
}
