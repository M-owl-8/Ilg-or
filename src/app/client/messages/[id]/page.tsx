import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { ChatWindow } from "@/components/messaging/chat-window";
import { ArrowLeft } from "lucide-react";

export default async function ClientConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const uid = session!.user.id;

  const conv = await prisma.conversation.findUnique({
    where: { id },
    include: {
      members: { include: { user: { select: { id: true, name: true, avatar: true } } } },
      project: { select: { id: true, title: true } },
    },
  });

  if (!conv || !conv.members.find((m) => m.userId === uid)) notFound();

  const others = conv.members.filter((m) => m.userId !== uid);
  const title = conv.type === "PROJECT"
    ? `📁 ${conv.project?.title}`
    : others.map((m) => m.user.name).join(", ");

  return (
    <div className="max-w-2xl flex flex-col" style={{ height: "calc(100vh - 3.5rem - 3rem)" }}>
      <div className="flex items-center gap-3 pb-4 border-b">
        <Link href="/client/messages" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        {others.length === 1 && (
          <Avatar src={others[0].user.avatar} name={others[0].user.name} size="sm" />
        )}
        <span className="font-medium">{title}</span>
      </div>
      <ChatWindow conversationId={id} currentUserId={uid} />
    </div>
  );
}
