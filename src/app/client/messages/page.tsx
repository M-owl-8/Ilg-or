import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { MessageSquare } from "lucide-react";

export default async function ClientMessagesPage() {
  const session = await auth();
  const uid = session!.user.id;

  const conversations = await prisma.conversation.findMany({
    where: { members: { some: { userId: uid } } },
    orderBy: { createdAt: "desc" },
    include: {
      members: { include: { user: { select: { id: true, name: true, avatar: true } } } },
      project: { select: { id: true, title: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { sender: { select: { name: true } } },
      },
    },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Xabarlar</h1>
      {conversations.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>Hali xabarlar yo'q.</p>
        </div>
      ) : (
        <div className="rounded-lg border divide-y">
          {conversations.map((conv) => {
            const other = conv.members.find((m) => m.userId !== uid)?.user;
            const last = conv.messages[0];
            return (
              <Link key={conv.id} href={`/client/messages/${conv.id}`}
                className="flex items-center gap-3 p-3 hover:bg-muted/30 transition-colors">
                {other ? (
                  <Avatar src={other.avatar} name={other.name} size="md" />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">
                    {conv.type === "PROJECT" ? `📁 ${conv.project?.title}` : other?.name ?? "Guruh"}
                  </div>
                  {last && (
                    <div className="text-xs text-muted-foreground truncate">
                      {last.sender.name}: {last.content}
                    </div>
                  )}
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {last ? new Date(last.createdAt).toLocaleDateString("uz-UZ") : ""}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
