import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const developerId = searchParams.get("developerId");

  const role = session.user.role;
  const isMentor = role === "HEAD_MENTOR" || role === "SUB_MENTOR";
  const isDeveloper = role === "DEVELOPER";

  const where: Record<string, unknown> = {};
  if (isMentor) {
    where.mentorId = session.user.id;
    if (developerId) where.developerId = developerId;
  } else if (isDeveloper) {
    where.developerId = session.user.id;
  } else if (role === "ADMIN") {
    if (developerId) where.developerId = developerId;
  } else {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const assessments = await prisma.mentorAssessment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      mentor: { select: { id: true, name: true, avatar: true } },
      developer: { select: { id: true, name: true, level: true } },
    },
  });

  return NextResponse.json(assessments);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = session.user.role;
  if (role !== "HEAD_MENTOR" && role !== "SUB_MENTOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { developerId, period, scores, notes, recommendPromotion, goalsForNext } = body;
  if (!developerId || !period || !scores) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const assessment = await prisma.mentorAssessment.create({
    data: {
      mentorId: session.user.id,
      developerId,
      period,
      scores,
      notes,
      recommendPromotion: recommendPromotion ?? false,
      goalsForNext,
    },
    include: {
      developer: { select: { id: true, name: true, level: true } },
    },
  });

  // If promotion recommended, create a promotion request
  if (recommendPromotion) {
    const developer = await prisma.user.findUnique({ where: { id: developerId } });
    if (developer?.level) {
      const levels = ["INTERN", "JUNIOR", "MID", "SENIOR", "LEAD"];
      const idx = levels.indexOf(developer.level);
      if (idx >= 0 && idx < levels.length - 1) {
        await prisma.promotionRequest.create({
          data: {
            developerId,
            fromLevel: developer.level,
            toLevel: levels[idx + 1] as never,
            requestedById: session.user.id,
            justification: notes ?? `${period} davri uchun baholash`,
          },
        });
      }
    }
  }

  return NextResponse.json(assessment, { status: 201 });
}
