import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.developerId !== session.user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (project.status !== "IN_PROGRESS") return NextResponse.json({ error: "Not in progress" }, { status: 400 });

  const { progress } = await req.json();
  if (typeof progress !== "number" || progress < 0 || progress > 100) {
    return NextResponse.json({ error: "Progress must be 0-100" }, { status: 400 });
  }

  const updated = await prisma.project.update({ where: { id }, data: { progress } });
  return NextResponse.json(updated);
}
