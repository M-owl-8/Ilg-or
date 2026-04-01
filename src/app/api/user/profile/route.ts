import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, name: true, email: true, phone: true, bio: true,
      githubUrl: true, avatar: true, role: true, level: true,
      region: { select: { id: true, name: true, code: true } },
    },
  });

  return NextResponse.json(user);
}

const updateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  githubUrl: z.string().url().optional().or(z.literal("")),
  phone: z.string().optional(),
  regionCode: z.string().optional(),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
    where: { id: session.user.id },
    data: {
      ...rest,
      githubUrl: rest.githubUrl || null,
      ...(regionId ? { regionId } : {}),
    },
    select: {
      id: true, name: true, email: true, phone: true, bio: true,
      githubUrl: true, avatar: true, role: true, level: true,
      region: { select: { id: true, name: true, code: true } },
    },
  });

  return NextResponse.json(user);
}
