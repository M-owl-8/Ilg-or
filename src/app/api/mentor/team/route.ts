import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "HEAD_MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const team = await prisma.mentorTeam.findFirst({
    where: { headMentorId: session.user.id },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true, name: true, email: true, avatar: true, isActive: true, createdAt: true,
            },
          },
        },
      },
    },
  });

  return NextResponse.json(team);
}

const addSchema = z.object({ userId: z.string().cuid() });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "HEAD_MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const team = await prisma.mentorTeam.findFirst({ where: { headMentorId: session.user.id } });
  if (!team) return NextResponse.json({ error: "No team found" }, { status: 404 });

  // Promote user to SUB_MENTOR
  await prisma.user.update({
    where: { id: parsed.data.userId },
    data: { role: "SUB_MENTOR", regionId: team.regionId },
  });

  const member = await prisma.mentorTeamMember.create({
    data: { teamId: team.id, userId: parsed.data.userId },
  });

  return NextResponse.json(member, { status: 201 });
}
