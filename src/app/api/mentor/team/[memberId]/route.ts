import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(_req: Request, { params }: { params: Promise<{ memberId: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "HEAD_MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { memberId } = await params;
  const member = await prisma.mentorTeamMember.findUnique({
    where: { id: memberId },
    include: { team: true },
  });

  if (!member || member.team.headMentorId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Demote back to DEVELOPER role
  await prisma.user.update({
    where: { id: member.userId },
    data: { role: "DEVELOPER" },
  });

  await prisma.mentorTeamMember.delete({ where: { id: memberId } });
  return NextResponse.json({ success: true });
}
