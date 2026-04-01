"use client";

import { useState, useEffect, useCallback } from "react";
import { PostCard } from "./post-card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface Post {
  id: string;
  content: string;
  type: string;
  createdAt: string;
  liked: boolean;
  author: { id: string; name: string; avatar?: string | null; level?: string | null };
  _count: { likes: number; comments: number };
}

export function SocialFeed({ currentUserId }: { currentUserId: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [newPost, setNewPost] = useState("");
  const [posting, setPosting] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const load = useCallback(async (cur?: string) => {
    setLoading(true);
    const url = `/api/posts${cur ? `?cursor=${cur}` : ""}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (cur) {
        setPosts((p) => [...p, ...data.posts]);
      } else {
        setPosts(data.posts);
      }
      setCursor(data.nextCursor);
      setHasMore(!!data.nextCursor);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function submitPost() {
    if (!newPost.trim()) return;
    setPosting(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newPost.trim() }),
    });
    setPosting(false);
    if (res.ok) {
      const post = await res.json();
      setPosts((p) => [post, ...p]);
      setNewPost("");
    }
  }

  return (
    <div className="space-y-4">
      {/* Compose */}
      <div className="rounded-lg border p-4 space-y-3">
        <textarea
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Nima haqida o'ylayapsiz?"
          className="w-full resize-none rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          rows={3}
        />
        <div className="flex justify-end">
          <Button size="sm" onClick={submitPost} disabled={posting || !newPost.trim()}>
            {posting ? "Yuborilmoqda..." : "E'lon qilish"}
          </Button>
        </div>
      </div>

      {/* Posts */}
      {posts.map((post) => (
        <PostCard key={post.id} post={post} currentUserId={currentUserId} />
      ))}

      {loading && (
        <div className="flex justify-center py-4">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground text-sm">
          Hali postlar yo'q. O'rnatgan odamlaringizni kuzating!
        </div>
      )}

      {hasMore && !loading && (
        <Button variant="outline" className="w-full" onClick={() => load(cursor ?? undefined)}>
          Ko'proq yuklash
        </Button>
      )}
    </div>
  );
}
