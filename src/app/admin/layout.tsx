import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Globe,
  Users,
  FolderOpen,
  Newspaper,
  BookOpen,
  Zap,
  BarChart3,
  Bell,
  Settings,
  TrendingUp,
} from "lucide-react";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/regions", label: "Viloyatlar", icon: Globe },
  { href: "/admin/users", label: "Foydalanuvchilar", icon: Users },
  { href: "/admin/promotions", label: "Darajalar", icon: TrendingUp },
  { href: "/admin/projects", label: "Loyihalar", icon: FolderOpen },
  { href: "/admin/news", label: "Yangiliklar", icon: Newspaper },
  { href: "/admin/knowledge", label: "Bilimlar bazasi", icon: BookOpen },
  { href: "/admin/services", label: "Xizmatlar", icon: Zap },
  { href: "/admin/analytics", label: "Tahlil", icon: BarChart3 },
  { href: "/admin/notifications", label: "Bildirishnomalar", icon: Bell },
  { href: "/admin/settings", label: "Sozlamalar", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-60 shrink-0 border-r bg-background flex flex-col">
        <div className="px-6 py-5 border-b">
          <Link href="/" className="text-lg font-bold">Ilg'or</Link>
          <p className="text-xs text-muted-foreground mt-0.5">Admin portali</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted transition-colors"
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-3 border-t">
          <div className="text-sm font-medium truncate">{session.user.name}</div>
          <div className="text-xs text-muted-foreground">ADMIN</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b px-6 flex items-center justify-between shrink-0">
          <div />
          <div className="flex items-center gap-3">
            <Link href="/admin/notifications">
              <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <div className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-semibold">
              {session.user.name[0]}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
