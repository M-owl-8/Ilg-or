import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  role: z.enum(["ADMIN", "HEAD_MENTOR", "SUB_MENTOR", "DEVELOPER", "CLIENT"]).optional(),
  level: z.enum(["INTERN", "JUNIOR", "MID", "SENIOR", "LEAD"]).optional().nullable(),
  regionCode: z.string().optional(),
  isActive: z.boolean().optional(),
  canOffer: z.boolean().optional(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, name: true, email: true, phone: true, role: true, level: true,
      isActive: true, canOffer: true, bio: true, githubUrl: true, avatar: true,
      createdAt: true, updatedAt: true,
      region: { select: { id: true, name: true, code: true } },
      metrics: true,
      clientProjects: { select: { id: true, title: true, status: true }, take: 5 },
      developerProjects: { select: { id: true, title: true, status: true }, take: 5 },
    },
  });

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(user);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const { regionCode, ...rest } = parsed.data;

  let regionId: string | undefined;
  if (regionCode) {
    const region = await prisma.region.findUnique({ where: { code: regionCode as never } });
    if (!region) return NextResponse.json({ error: "Region not found" }, { status: 400 });
    regionId = region.id;
  }

  const user = await prisma.user.update({
    where: { id },
    data: { ...rest, ...(regionId ? { regionId } : {}) },
    select: {
      id: true, name: true, email: true, role: true, level: true,
      isActive: true, region: { select: { name: true, code: true } },
    },
  });

  return NextResponse.json(user);
}
