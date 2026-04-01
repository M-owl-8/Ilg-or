import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const limit = 20;

  // Social feed: posts from followed users + own posts
  const following = await prisma.follow.findMany({
    where: { followerId: session.user.id },
    select: { followingId: true },
  });
  const ids = [session.user.id, ...following.map((f) => f.followingId)];

  const posts = await prisma.post.findMany({
    where: { authorId: { in: ids } },
    orderBy: { createdAt: "desc" },
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    include: {
      author: { select: { id: true, name: true, avatar: true, level: true } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: session.user.id }, select: { id: true } },
    },
  });

  return NextResponse.json({
    posts: posts.map((p) => ({ ...p, liked: p.likes.length > 0 })),
    nextCursor: posts.length === limit ? posts[posts.length - 1].id : null,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, type } = await req.json();
  if (!content?.trim()) return NextResponse.json({ error: "Content required" }, { status: 400 });

  const post = await prisma.post.create({
    data: {
      authorId: session.user.id,
      content: content.trim(),
      type: type ?? "POST",
    },
    include: {
      author: { select: { id: true, name: true, avatar: true, level: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  return NextResponse.json({ ...post, liked: false }, { status: 201 });
}
