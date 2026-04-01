"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Send } from "lucide-react";

interface PostComment {
  id: string;
  content: string;
  createdAt: string | Date;
  user: { id: string; name: string; avatar?: string | null };
}

interface Post {
  id: string;
  content: string;
  type: string;
  createdAt: string | Date;
  liked: boolean;
  author: { id: string; name: string; avatar?: string | null; level?: string | null };
  _count: { likes: number; comments: number };
}

export function PostCard({ post, currentUserId }: { post: Post; currentUserId: string }) {
  const [liked, setLiked] = useState(post.liked);
  const [likeCount, setLikeCount] = useState(post._count.likes);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);

  async function toggleLike() {
    const method = liked ? "DELETE" : "POST";
    const res = await fetch(`/api/posts/${post.id}/like`, { method });
    if (res.ok) {
      const data = await res.json();
      setLiked(!liked);
      setLikeCount(data.likes);
    }
  }

  async function loadComments() {
    if (showComments) { setShowComments(false); return; }
    const res = await fetch(`/api/posts/${post.id}/comments`);
    if (res.ok) setComments(await res.json());
    setShowComments(true);
  }

  async function submitComment() {
    if (!commentText.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentText.trim() }),
    });
    setLoading(false);
    if (res.ok) {
      const c = await res.json();
      setComments((cs) => [...cs, c]);
      setCommentText("");
    }
  }

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex items-start gap-3">
        <Avatar src={post.author.avatar} name={post.author.name} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{post.author.name}</span>
            {post.author.level && (
              <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{post.author.level}</span>
            )}
            {post.type === "ACHIEVEMENT" && (
              <span className="text-xs text-yellow-600 bg-yellow-50 border border-yellow-200 px-1.5 py-0.5 rounded">🏆 Yutuq</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(post.createdAt).toLocaleDateString("uz-UZ")}
          </p>
        </div>
      </div>

      <p className="text-sm whitespace-pre-wrap">{post.content}</p>

      <div className="flex items-center gap-4 pt-1">
        <button
          onClick={toggleLike}
          className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? "text-red-500" : "text-muted-foreground hover:text-red-400"}`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
          <span>{likeCount}</span>
        </button>
        <button
          onClick={loadComments}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{post._count.comments}</span>
        </button>
      </div>

      {showComments && (
        <div className="space-y-2 pt-2 border-t">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <Avatar src={c.user.avatar} name={c.user.name} size="sm" />
              <div className="flex-1 rounded-lg bg-muted/40 px-3 py-2">
                <span className="text-xs font-medium">{c.user.name}</span>
                <p className="text-sm mt-0.5">{c.content}</p>
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), submitComment())}
              placeholder="Izoh qoldiring..."
              className="flex-1 rounded-md border bg-background px-3 py-1.5 text-sm outline-none focus:ring-1 focus:ring-ring"
              disabled={loading}
            />
            <Button size="icon" className="h-8 w-8" onClick={submitComment} disabled={loading || !commentText.trim()}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
