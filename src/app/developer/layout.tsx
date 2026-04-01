import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  FolderOpen,
  BookOpen,
  Users,
  Zap,
  MessageSquare,
  Bell,
  User,
  Settings,
  Rss,
} from "lucide-react";

const navItems = [
  { href: "/developer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/developer/feed", label: "Yangiliklar", icon: Newspaper },
  { href: "/developer/social", label: "Jamiyat", icon: Rss },
  { href: "/developer/projects", label: "Loyihalarim", icon: FolderOpen },
  { href: "/developer/learning", label: "O'rganish", icon: BookOpen },
  { href: "/developer/community/groups", label: "Guruhlar", icon: Users },
  { href: "/developer/services", label: "Xizmatlar", icon: Zap },
  { href: "/developer/messages", label: "Xabarlar", icon: MessageSquare },
  { href: "/developer/notifications", label: "Bildirishnomalar", icon: Bell },
  { href: "/developer/profile", label: "Profil", icon: User },
  { href: "/developer/settings", label: "Sozlamalar", icon: Settings },
];

export default async function DeveloperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "DEVELOPER") redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-60 shrink-0 border-r bg-background flex flex-col">
        <div className="px-6 py-5 border-b">
          <Link href="/" className="text-lg font-bold">Ilg'or</Link>
          <p className="text-xs text-muted-foreground mt-0.5">Dasturchi portali</p>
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
          <div className="text-xs text-muted-foreground">{session.user.level ?? "INTERN"}</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b px-6 flex items-center justify-between shrink-0">
          <div />
          <div className="flex items-center gap-3">
            <Link href="/developer/messages">
              <MessageSquare className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <Link href="/developer/notifications">
              <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <Link href="/developer/profile">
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
