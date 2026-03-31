import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  Code2,
  Users,
  BarChart3,
  MessageSquare,
  Bell,
  BookOpen,
  Settings,
  UserCog,
} from "lucide-react";

export default async function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (
    !session?.user ||
    !["HEAD_MENTOR", "SUB_MENTOR"].includes(session.user.role)
  ) {
    redirect("/login");
  }

  const isHead = session.user.role === "HEAD_MENTOR";

  const navItems = [
    { href: "/mentor/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/mentor/projects", label: "Loyihalar", icon: FolderOpen },
    { href: "/mentor/developers", label: "Dasturchilar", icon: Code2 },
    { href: "/mentor/clients", label: "Mijozlar", icon: Users },
    ...(isHead ? [{ href: "/mentor/team", label: "Jamoam", icon: UserCog }] : []),
    { href: "/mentor/analytics", label: "Tahlil", icon: BarChart3 },
    { href: "/mentor/messages", label: "Xabarlar", icon: MessageSquare },
    { href: "/mentor/notifications", label: "Bildirishnomalar", icon: Bell },
    ...(isHead ? [{ href: "/mentor/knowledge", label: "Bilimlar bazasi", icon: BookOpen }] : []),
    { href: "/mentor/settings", label: "Sozlamalar", icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-60 shrink-0 border-r bg-background flex flex-col">
        <div className="px-6 py-5 border-b">
          <Link href="/" className="text-lg font-bold">Ilg'or</Link>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isHead ? "Bosh mentor portali" : "Mentor portali"}
          </p>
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
          <div className="text-xs text-muted-foreground">{session.user.role}</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b px-6 flex items-center justify-between shrink-0">
          <div />
          <div className="flex items-center gap-3">
            <Link href="/mentor/messages">
              <MessageSquare className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <Link href="/mentor/notifications">
              <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
              {session.user.name[0]}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
