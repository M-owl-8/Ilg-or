import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const section = await prisma.section.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      children: { orderBy: { order: "asc" } },
      parent: { select: { id: true, title: true, slug: true } },
    },
  });

  if (!section) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Check user progress if logged in
  let progress = null;
  if (session?.user) {
    progress = await prisma.learningProgress.findUnique({
      where: { userId_sectionId: { userId: session.user.id, sectionId: section.id } },
    });
  }

  return NextResponse.json({ ...section, userProgress: progress });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "HEAD_MENTOR"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json();
  const updated = await prisma.section.update({ where: { id }, data: body });
  return NextResponse.json(updated);
}
