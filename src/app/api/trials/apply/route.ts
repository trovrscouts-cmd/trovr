import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { trialId } = await req.json();

  const existing = await prisma.trialApplication.findFirst({
    where: { trialId, playerId: session.user.id }
  });
  if (existing) return NextResponse.json({ error: "Already applied" }, { status: 400 });

  const trial = await prisma.trialAnnouncement.findUnique({ where: { id: trialId } });
  if (!trial) return NextResponse.json({ error: "Trial not found" }, { status: 404 });

  await prisma.trialApplication.create({
    data: { trialId, playerId: session.user.id, status: "PENDING" }
  });

  // Notify the scout/academy who posted the trial
  await prisma.notification.create({
    data: {
      userId: trial.userId,
      type: "TRIAL_APPLICATION",
      title: "New trial application",
      content: `${session.user.name} applied for "${trial.title}"`,
      link: `/dashboard/scout/trials`,
    }
  });

  return NextResponse.json({ success: true });
}
