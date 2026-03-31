import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().regex(/^\+998\d{9}$/).optional().or(z.literal("")),
  password: z.string().min(8),
  role: z.enum(["CLIENT", "DEVELOPER"]),
  regionCode: z.string().min(1),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ma'lumotlar noto'g'ri", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, email, phone, password, role, regionCode } = parsed.data;

  if (!email && !phone) {
    return NextResponse.json(
      { error: "Email yoki telefon kiritilishi shart" },
      { status: 400 }
    );
  }

  // Check uniqueness
  if (email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Bu email allaqachon ro'yxatdan o'tgan" }, { status: 409 });
    }
  }

  if (phone) {
    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json({ error: "Bu telefon raqam allaqachon ro'yxatdan o'tgan" }, { status: 409 });
    }
  }

  // Find region
  const region = await prisma.region.findUnique({ where: { code: regionCode as never } });
  if (!region) {
    return NextResponse.json({ error: "Viloyat topilmadi" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email: email || null,
      phone: phone || null,
      passwordHash,
      role,
      regionId: region.id,
      level: role === "DEVELOPER" ? "INTERN" : undefined,
    },
  });

  // Create metrics record for developers
  if (role === "DEVELOPER") {
    await prisma.developerMetrics.create({ data: { userId: user.id } });
  }

  return NextResponse.json({ success: true, userId: user.id }, { status: 201 });
}
