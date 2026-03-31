import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function DeveloperDashboard() {
  const session = await auth();
  const userId = session!.user.id;

  const [activeProject, metrics, unreadNotifications] = await Promise.all([
    prisma.project.findFirst({
      where: { developerId: userId, status: "IN_PROGRESS" },
    }),
    prisma.developerMetrics.findUnique({ where: { userId } }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Xush kelibsiz, {session!.user.name}</h1>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{session!.user.level ?? "INTERN"}</div>
          <div className="text-sm text-muted-foreground">Daraja</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{metrics?.completedProjects ?? 0}</div>
          <div className="text-sm text-muted-foreground">Yakunlangan loyihalar</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">
            {metrics?.avgClientRating ? metrics.avgClientRating.toFixed(1) : "—"}
          </div>
          <div className="text-sm text-muted-foreground">O'rtacha reyting</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{unreadNotifications}</div>
          <div className="text-sm text-muted-foreground">Bildirishnomalar</div>
        </div>
      </div>

      {/* Active project */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Joriy loyiha</h2>
        {activeProject ? (
          <Link
            href={`/developer/projects/${activeProject.id}`}
            className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted transition-colors"
          >
            <div>
              <div className="font-medium">{activeProject.title}</div>
              <div className="text-sm text-muted-foreground">{activeProject.type}</div>
            </div>
            <div className="flex items-center gap-4">
              {activeProject.deadline && (
                <div className="text-sm text-muted-foreground">
                  Muddat: {new Date(activeProject.deadline).toLocaleDateString("uz-UZ")}
                </div>
              )}
              <div className="text-sm font-medium">{activeProject.progress}%</div>
            </div>
          </Link>
        ) : (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            Hozirda faol loyiha yo'q
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-4">
        <Link href="/developer/learning" className="rounded-lg border p-4 hover:bg-muted transition-colors">
          <div className="font-medium">O'rganish</div>
          <div className="text-sm text-muted-foreground mt-1">O'quv yo'llarini davom ettiring</div>
        </Link>
        <Link href="/developer/feed" className="rounded-lg border p-4 hover:bg-muted transition-colors">
          <div className="font-medium">Lenta</div>
          <div className="text-sm text-muted-foreground mt-1">Hamjamiyat yangiliklar</div>
        </Link>
        <Link href="/developer/profile/portfolio" className="rounded-lg border p-4 hover:bg-muted transition-colors">
          <div className="font-medium">Portfolio</div>
          <div className="text-sm text-muted-foreground mt-1">Ishlaringizni ko'rsating</div>
        </Link>
      </div>
    </div>
  );
}
