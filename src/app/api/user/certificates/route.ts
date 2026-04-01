import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1).max(100),
  issuedBy: z.string().max(100).optional(),
  issuedAt: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const certs = await prisma.certificate.findMany({
    where: { userId: session.user.id },
    orderBy: { issuedAt: "desc" },
  });
  return NextResponse.json(certs);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const cert = await prisma.certificate.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title,
      issuedBy: parsed.data.issuedBy || null,
      issuedAt: parsed.data.issuedAt ? new Date(parsed.data.issuedAt) : null,
      imageUrl: parsed.data.imageUrl || null,
    },
  });

  return NextResponse.json(cert, { status: 201 });
}
