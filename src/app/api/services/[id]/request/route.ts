import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const service = await prisma.service.findUnique({ where: { id } });
  if (!service || service.status !== "ACTIVE") {
    return NextResponse.json({ error: "Service not available" }, { status: 400 });
  }
  if (service.providerId === session.user.id) {
    return NextResponse.json({ error: "Cannot request own service" }, { status: 400 });
  }

  const { note } = await req.json();

  const request = await prisma.serviceRequest.create({
    data: { serviceId: id, requesterId: session.user.id, note },
    include: { requester: { select: { id: true, name: true, avatar: true } } },
  });

  return NextResponse.json(request, { status: 201 });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const { requestId, status } = await req.json();
  const request = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: { service: true },
  });

  if (!request || request.serviceId !== id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Provider can accept/complete/cancel; requester can cancel
  const isProvider = request.service.providerId === session.user.id;
  const isRequester = request.requesterId === session.user.id;
  if (!isProvider && !isRequester) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const updated = await prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status },
  });

  return NextResponse.json(updated);
}
