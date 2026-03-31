import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ClientDashboard() {
  const session = await auth();
  const userId = session!.user.id;

  const [activeProjects, unreadNotifications] = await Promise.all([
    prisma.project.findMany({
      where: {
        clientId: userId,
        status: { notIn: ["DRAFT", "COMPLETED", "CANCELLED"] },
      },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Xush kelibsiz, {session!.user.name}</h1>
        <Link
          href="/client/projects/new"
          className="rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:opacity-90"
        >
          + Yangi loyiha
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{activeProjects.length}</div>
          <div className="text-sm text-muted-foreground">Faol loyihalar</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">{unreadNotifications}</div>
          <div className="text-sm text-muted-foreground">O'qilmagan bildirishnomalar</div>
        </div>
        <div className="rounded-lg border p-4">
          <div className="text-2xl font-bold">—</div>
          <div className="text-sm text-muted-foreground">Xabarlar</div>
        </div>
      </div>

      {/* Active projects */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Faol loyihalar</h2>
        {activeProjects.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            <p>Hali faol loyihalar yo'q.</p>
            <Link href="/client/projects/new" className="mt-2 inline-block text-sm underline">
              Yangi loyiha yarating
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {activeProjects.map((project) => (
              <Link
                key={project.id}
                href={`/client/projects/${project.id}`}
                className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted transition-colors"
              >
                <div>
                  <div className="font-medium">{project.title}</div>
                  <div className="text-sm text-muted-foreground">{project.type}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs rounded-full border px-2 py-0.5">{project.status}</span>
                  <div className="text-sm text-muted-foreground">{project.progress}%</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
