import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function AdminDashboard() {
  const [
    totalUsers,
    totalProjects,
    totalRegions,
    activeProjects,
    pendingReviews,
    usersByRole,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.region.count(),
    prisma.project.count({ where: { status: "IN_PROGRESS" } }),
    prisma.project.count({ where: { status: "REVIEW" } }),
    prisma.user.groupBy({ by: ["role"], _count: true }),
  ]);

  const roleMap = Object.fromEntries(
    usersByRole.map((r) => [r.role, r._count])
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Platforma boshqaruvi</h1>

      {/* Platform stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{totalUsers}</div>
          <div className="text-sm text-muted-foreground">Jami foydalanuvchilar</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{totalProjects}</div>
          <div className="text-sm text-muted-foreground">Jami loyihalar</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{activeProjects}</div>
          <div className="text-sm text-muted-foreground">Faol loyihalar</div>
        </div>
        <div className="rounded-lg border p-4 border-orange-200 bg-orange-50">
          <div className="text-2xl font-bold text-orange-600">{pendingReviews}</div>
          <div className="text-sm text-orange-600">Ko'rib chiqish kutmoqda</div>
        </div>
      </div>

      {/* Role breakdown */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Foydalanuvchilar taqsimoti</h2>
        <div className="grid grid-cols-5 gap-4">
          {(["ADMIN", "HEAD_MENTOR", "SUB_MENTOR", "DEVELOPER", "CLIENT"] as const).map((role) => (
            <div key={role} className="rounded-lg border p-4 text-center">
              <div className="text-xl font-bold">{roleMap[role] ?? 0}</div>
              <div className="text-xs text-muted-foreground mt-1">{role}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick links */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Tezkor harakatlar</h2>
        <div className="grid grid-cols-3 gap-4">
          <Link href="/admin/users/mentors/assign" className="rounded-lg border p-4 hover:bg-muted transition-colors">
            <div className="font-medium">Bosh mentor tayinlash</div>
            <div className="text-sm text-muted-foreground mt-1">{totalRegions} ta viloyat</div>
          </Link>
          <Link href="/admin/news/new" className="rounded-lg border p-4 hover:bg-muted transition-colors">
            <div className="font-medium">Yangilik yozish</div>
            <div className="text-sm text-muted-foreground mt-1">Maqola yaratish</div>
          </Link>
          <Link href="/admin/analytics" className="rounded-lg border p-4 hover:bg-muted transition-colors">
            <div className="font-medium">Chuqur tahlil</div>
            <div className="text-sm text-muted-foreground mt-1">Barcha ko'rsatkichlar</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
