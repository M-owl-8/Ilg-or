import { PrismaClient, RegionCode } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const REGIONS: { code: RegionCode; name: string }[] = [
  { code: "TASHKENT_CITY", name: "Toshkent shahri" },
  { code: "TASHKENT_REGION", name: "Toshkent viloyati" },
  { code: "SAMARKAND", name: "Samarqand viloyati" },
  { code: "BUKHARA", name: "Buxoro viloyati" },
  { code: "NAVOI", name: "Navoiy viloyati" },
  { code: "KASHKADARYA", name: "Qashqadaryo viloyati" },
  { code: "SURKHANDARYA", name: "Surxondaryo viloyati" },
  { code: "JIZZAKH", name: "Jizzax viloyati" },
  { code: "SIRDARYA", name: "Sirdaryo viloyati" },
  { code: "FERGANA", name: "Farg'ona viloyati" },
  { code: "ANDIJAN", name: "Andijon viloyati" },
  { code: "NAMANGAN", name: "Namangan viloyati" },
  { code: "KHOREZM", name: "Xorazm viloyati" },
  { code: "KARAKALPAKSTAN", name: "Qoraqalpog'iston Respublikasi" },
];

async function main() {
  console.log("Seeding regions...");
  for (const region of REGIONS) {
    await prisma.region.upsert({
      where: { code: region.code },
      update: { name: region.name },
      create: region,
    });
  }

  const tashkent = await prisma.region.findUnique({
    where: { code: "TASHKENT_CITY" },
  });

  console.log("Seeding admin user...");
  const adminHash = await bcrypt.hash("admin123456", 12);
  await prisma.user.upsert({
    where: { email: "admin@ilgor.uz" },
    update: {},
    create: {
      name: "Ilg'or Admin",
      email: "admin@ilgor.uz",
      passwordHash: adminHash,
      role: "ADMIN",
      regionId: tashkent!.id,
    },
  });

  console.log("Seeding sample HEAD_MENTOR...");
  const mentorHash = await bcrypt.hash("mentor123456", 12);
  const headMentor = await prisma.user.upsert({
    where: { email: "mentor@ilgor.uz" },
    update: {},
    create: {
      name: "Bosh Mentor",
      email: "mentor@ilgor.uz",
      passwordHash: mentorHash,
      role: "HEAD_MENTOR",
      regionId: tashkent!.id,
    },
  });

  // Create mentor team
  await prisma.mentorTeam.upsert({
    where: { regionId: tashkent!.id },
    update: {},
    create: {
      regionId: tashkent!.id,
      headMentorId: headMentor.id,
    },
  });

  console.log("Seeding sample DEVELOPER...");
  const devHash = await bcrypt.hash("dev123456", 12);
  const developer = await prisma.user.upsert({
    where: { email: "dev@ilgor.uz" },
    update: {},
    create: {
      name: "Test Developer",
      email: "dev@ilgor.uz",
      passwordHash: devHash,
      role: "DEVELOPER",
      level: "JUNIOR",
      regionId: tashkent!.id,
      canOffer: false,
    },
  });

  await prisma.developerMetrics.upsert({
    where: { userId: developer.id },
    update: {},
    create: { userId: developer.id },
  });

  console.log("Seeding sample CLIENT...");
  const clientHash = await bcrypt.hash("client123456", 12);
  await prisma.user.upsert({
    where: { email: "client@ilgor.uz" },
    update: {},
    create: {
      name: "Test Client",
      email: "client@ilgor.uz",
      passwordHash: clientHash,
      role: "CLIENT",
      regionId: tashkent!.id,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
