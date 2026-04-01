import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = 20;

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { title: { path: ["uz"], string_contains: search } },
      { title: { path: ["en"], string_contains: search } },
    ];
  }

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true, title: true, slug: true, coverImage: true,
        category: true, tags: true, publishedAt: true,
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.article.count({ where }),
  ]);

  return NextResponse.json({ articles, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = ["ADMIN", "HEAD_MENTOR"];
  if (!allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { title, slug, body: articleBody, category, tags, coverImage, status } = body;

  if (!title || !slug || !articleBody || !category) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const article = await prisma.article.create({
    data: {
      title,
      slug,
      body: articleBody,
      category,
      tags: tags ?? [],
      coverImage,
      authorId: session.user.id,
      status: status ?? "DRAFT",
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  return NextResponse.json(article, { status: 201 });
}
