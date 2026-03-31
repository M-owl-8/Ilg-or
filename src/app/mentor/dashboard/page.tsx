import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function MentorDashboard() {
  const session = await auth();
  const userId = session!.user.id;
  const regionId = session!.user.regionId;

  const regionFilter = regionId ? { regionId } : {};

  const [
    totalDevelopers,
    activeProjects,
    pendingProjects,
    reviewProjects,
    unreadNotifications,
  ] = await Promise.all([
    prisma.user.count({ where: { ...regionFilter, role: "DEVELOPER" } }),
    prisma.project.count({ where: { ...regionFilter, status: "IN_PROGRESS" } }),
    prisma.project.count({ where: { ...regionFilter, status: "PUBLISHED" } }),
    prisma.project.count({ where: { ...regionFilter, status: "REVIEW" } }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  const recentProjects = await prisma.project.findMany({
    where: regionFilter,
    orderBy: { updatedAt: "desc" },
    take: 5,
    include: { client: { select: { name: true } }, developer: { select: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Viloyat boshqaruvi</h1>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{totalDevelopers}</div>
          <div className="text-sm text-muted-foreground">Dasturchilar</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{activeProjects}</div>
          <div className="text-sm text-muted-foreground">Faol loyihalar</div>
        </div>
        <div className="rounded-lg border p-4 border-orange-200 bg-orange-50">
          <div className="text-2xl font-bold text-orange-600">{pendingProjects}</div>
          <div className="text-sm text-orange-600">Tayinlash kerak</div>
        </div>
        <div className="rounded-lg border p-4 border-blue-200 bg-blue-50">
          <div className="text-2xl font-bold text-blue-600">{reviewProjects}</div>
          <div className="text-sm text-blue-600">Ko'rib chiqish kerak</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{unreadNotifications}</div>
          <div className="text-sm text-muted-foreground">Bildirishnomalar</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-4">
        <Link href="/mentor/projects?filter=pending" className="rounded-lg border p-4 hover:bg-muted transition-colors">
          <div className="font-medium">Tayinlanmagan loyihalar</div>
          <div className="text-sm text-muted-foreground mt-1">{pendingProjects} ta kutmoqda</div>
        </Link>
        <Link href="/mentor/projects?filter=review" className="rounded-lg border p-4 hover:bg-muted transition-colors">
          <div className="font-medium">Ko'rib chiqish</div>
          <div className="text-sm text-muted-foreground mt-1">{reviewProjects} ta yuborilgan</div>
        </Link>
        <Link href="/mentor/developers/assessments" className="rounded-lg border p-4 hover:bg-muted transition-colors">
          <div className="font-medium">Baholashlar</div>
          <div className="text-sm text-muted-foreground mt-1">Dasturchilarni baholash</div>
        </Link>
      </div>

      {/* Recent projects */}
      <div>
        <h2 className="text-lg font-semibold mb-3">So'ngi loyihalar</h2>
        <div className="rounded-lg border divide-y">
          {recentProjects.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">Loyihalar yo'q</div>
          ) : (
            recentProjects.map((project) => (
              <Link
                key={project.id}
                href={`/mentor/projects/${project.id}`}
                className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
              >
                <div>
                  <div className="font-medium">{project.title}</div>
                  <div className="text-sm text-muted-foreground">
                    {project.client.name}
                    {project.developer && ` → ${project.developer.name}`}
                  </div>
                </div>
                <span className="text-xs rounded-full border px-2 py-0.5">{project.status}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
