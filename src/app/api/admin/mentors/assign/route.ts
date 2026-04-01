import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const assignSchema = z.object({
  userId: z.string().cuid(),
  regionCode: z.string(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const { userId, regionCode } = parsed.data;

  const region = await prisma.region.findUnique({ where: { code: regionCode as never } });
  if (!region) return NextResponse.json({ error: "Region not found" }, { status: 400 });

  // Update user role to HEAD_MENTOR and assign region
  await prisma.user.update({
    where: { id: userId },
    data: { role: "HEAD_MENTOR", regionId: region.id },
  });

  // Upsert mentor team
  const team = await prisma.mentorTeam.upsert({
    where: { regionId: region.id },
    update: { headMentorId: userId },
    create: { regionId: region.id, headMentorId: userId },
  });

  return NextResponse.json({ success: true, teamId: team.id });
}
