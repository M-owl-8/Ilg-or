import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  MessageSquare,
  Bell,
  Zap,
  User,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/client/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/client/projects", label: "Loyihalarim", icon: FolderOpen },
  { href: "/client/messages", label: "Xabarlar", icon: MessageSquare },
  { href: "/client/notifications", label: "Bildirishnomalar", icon: Bell },
  { href: "/client/services", label: "Xizmatlar", icon: Zap },
  { href: "/client/profile", label: "Profil", icon: User },
  { href: "/client/settings", label: "Sozlamalar", icon: Settings },
];

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "CLIENT") redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r bg-background flex flex-col">
        <div className="px-6 py-5 border-b">
          <Link href="/" className="text-lg font-bold">Ilg'or</Link>
          <p className="text-xs text-muted-foreground mt-0.5">Mijoz portali</p>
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
        <div className="px-4 py-3 border-t text-sm text-muted-foreground truncate">
          {session.user.name}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b px-6 flex items-center justify-between shrink-0">
          <div />
          <div className="flex items-center gap-3">
            <Link href="/client/notifications">
              <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <Link href="/client/profile">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                {session.user.name[0]}
              </div>
            </Link>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
