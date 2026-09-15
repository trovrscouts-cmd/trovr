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

      // CHECK FREE LIMIT
    const { getUserSubscription, FREE_LIMITS } = await import("@/lib/subscription");
    const sub = await getUserSubscription(session.user.id);

    if (sub.isFree) {
      const thisMonthStart = new Date();
      thisMonthStart.setDate(1);
      thisMonthStart.setHours(0, 0, 0, 0);

      const monthlyCount = await prisma.trialApplication.count({
        where: {
          playerId: session.user.id,
          appliedAt: { gte: thisMonthStart }
        }
      });

      if (monthlyCount >= FREE_LIMITS.player.maxTrialApplicationsPerMonth) {
        return NextResponse.json({
          error: `Free plan limit: ${FREE_LIMITS.player.maxTrialApplicationsPerMonth} trial applications per month. Upgrade to Pro for unlimited applications.`,
          upgradeRequired: true,
        }, { status: 403 });
      }
    }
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
