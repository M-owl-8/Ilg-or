import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string; negId: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, negId } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const negotiation = await prisma.deadlineNegotiation.findUnique({ where: { id: negId } });
  if (!negotiation || negotiation.projectId !== id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (negotiation.proposedById === session.user.id) {
    return NextResponse.json({ error: "Cannot respond to your own proposal" }, { status: 400 });
  }

  const isParty = project.clientId === session.user.id || project.developerId === session.user.id;
  if (!isParty) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { action } = await req.json(); // "accept" | "reject"
  const status = action === "accept" ? "ACCEPTED" : "REJECTED";

  const updated = await prisma.deadlineNegotiation.update({
    where: { id: negId },
    data: { status },
  });

  // If accepted, set deadline on project and move to IN_PROGRESS
  if (action === "accept") {
    await prisma.project.update({
      where: { id },
      data: { deadline: negotiation.proposedDate, status: "IN_PROGRESS" },
    });
    await prisma.projectStatusLog.create({
      data: {
        projectId: id,
        fromStatus: "NEGOTIATION",
        toStatus: "IN_PROGRESS",
        changedById: session.user.id,
        note: "Muddat kelishildi",
      },
    });
  }

  return NextResponse.json(updated);
}
