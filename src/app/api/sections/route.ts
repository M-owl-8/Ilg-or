import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "KNOWLEDGE";

  const sections = await prisma.section.findMany({
    where: { parentId: null, type: type as never },
    orderBy: { order: "asc" },
    include: {
      children: {
        orderBy: { order: "asc" },
        include: {
          children: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  return NextResponse.json(sections);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["ADMIN", "HEAD_MENTOR"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { title, slug, content, parentId, order, type } = await req.json();
  if (!title || !slug) return NextResponse.json({ error: "title and slug required" }, { status: 400 });

  const section = await prisma.section.create({
    data: {
      title,
      slug,
      content,
      parentId,
      order: order ?? 0,
      type: type ?? "KNOWLEDGE",
      authorId: session.user.id,
    },
  });

  return NextResponse.json(section, { status: 201 });
}
