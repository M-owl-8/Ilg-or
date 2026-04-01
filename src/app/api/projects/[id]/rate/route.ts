import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.status !== "COMPLETED") {
    return NextResponse.json({ error: "Project not completed" }, { status: 400 });
  }

  const uid = session.user.id;
  const isClient = project.clientId === uid;
  const isDeveloper = project.developerId === uid;
  if (!isClient && !isDeveloper) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { score, comment, categories } = await req.json();
  if (!score || score < 1 || score > 5) {
    return NextResponse.json({ error: "Score must be 1-5" }, { status: 400 });
  }

  let toUserId: string;
  let type: "CLIENT_TO_DEVELOPER" | "DEVELOPER_TO_CLIENT";

  if (isClient) {
    toUserId = project.developerId!;
    type = "CLIENT_TO_DEVELOPER";
  } else {
    toUserId = project.clientId;
    type = "DEVELOPER_TO_CLIENT";
  }

  const rating = await prisma.rating.upsert({
    where: { fromUserId_projectId_type: { fromUserId: uid, projectId: id, type } },
    create: { fromUserId: uid, toUserId, projectId: id, score, comment, categories, type },
    update: { score, comment, categories },
  });

  // Update developer metrics if client rated developer
  if (type === "CLIENT_TO_DEVELOPER" && project.developerId) {
    const allRatings = await prisma.rating.findMany({
      where: { toUserId: project.developerId, type: "CLIENT_TO_DEVELOPER" },
    });
    const avg = allRatings.reduce((s, r) => s + r.score, 0) / allRatings.length;
    const completed = await prisma.project.count({
      where: { developerId: project.developerId, status: "COMPLETED" },
    });
    await prisma.developerMetrics.upsert({
      where: { userId: project.developerId },
      create: { userId: project.developerId, completedProjects: completed, avgClientRating: avg },
      update: { completedProjects: completed, avgClientRating: avg },
    });
  }

  return NextResponse.json(rating, { status: 201 });
}
