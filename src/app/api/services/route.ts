import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const mine = searchParams.get("mine") === "true";
  const session = await auth();

  const where: Record<string, unknown> = {};
  if (mine && session?.user) {
    where.providerId = session.user.id;
  } else {
    where.status = "ACTIVE";
    if (category) where.category = category;
  }

  const services = await prisma.service.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      provider: { select: { id: true, name: true, avatar: true, level: true } },
      _count: { select: { requests: true } },
    },
  });

  return NextResponse.json(services);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "DEVELOPER") {
    return NextResponse.json({ error: "Only developers can offer services" }, { status: 403 });
  }

  const { title, description, category, price } = await req.json();
  if (!title || !description || !category || !price) {
    return NextResponse.json({ error: "All fields required" }, { status: 400 });
  }

  const service = await prisma.service.create({
    data: {
      providerId: session.user.id,
      title,
      description,
      category,
      price: parseFloat(price),
    },
    include: { provider: { select: { id: true, name: true, avatar: true } } },
  });

  return NextResponse.json(service, { status: 201 });
}
