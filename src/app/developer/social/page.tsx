import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SocialFeed } from "@/components/social/social-feed";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

export default async function DeveloperSocialPage() {
  const session = await auth();
  const uid = session!.user.id;

  const [followerCount, followingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: uid } }),
    prisma.follow.count({ where: { followerId: uid } }),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Jamiyat lentasi</h1>
          <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
            <span><strong>{followingCount}</strong> kuzatilmoqda</span>
            <span><strong>{followerCount}</strong> kuzatuvchi</span>
          </div>
        </div>
      </div>
      <SocialFeed currentUserId={uid} />
    </div>
  );
}
