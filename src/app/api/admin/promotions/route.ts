import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const promotions = await prisma.promotionRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      developer: { select: { id: true, name: true, avatar: true, level: true } },
    },
  });

  return NextResponse.json(promotions);
}
