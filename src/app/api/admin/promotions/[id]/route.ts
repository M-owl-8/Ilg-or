import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;

  const { action } = await req.json(); // "approve" | "reject"
  const promotion = await prisma.promotionRequest.findUnique({ where: { id } });
  if (!promotion) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const status = action === "approve" ? "APPROVED" : "REJECTED";

  const [updated] = await Promise.all([
    prisma.promotionRequest.update({
      where: { id },
      data: { status, approvedById: session.user.id, resolvedAt: new Date() },
    }),
    // If approved, update developer level
    action === "approve"
      ? prisma.user.update({ where: { id: promotion.developerId }, data: { level: promotion.toLevel } })
      : Promise.resolve(),
  ]);

  return NextResponse.json(updated);
}
