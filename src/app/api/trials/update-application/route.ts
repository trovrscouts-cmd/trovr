import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { applicationId, status } = await req.json();

  const application = await prisma.trialApplication.update({
    where: { id: applicationId },
    data: { status },
    include: { trial: true }
  });

  // Notify player
  await prisma.notification.create({
    data: {
      userId: application.playerId,
      type: "TRIAL_UPDATE",
      title: status === "ACCEPTED"
        ? "Trial application accepted! 🎉"
        : status === "REJECTED"
        ? "Trial application update"
        : "Trial status updated",
      content: status === "ACCEPTED"
        ? `Your application for "${application.trial.title}" has been accepted!`
        : status === "REJECTED"
        ? `Your application for "${application.trial.title}" was not successful this time.`
        : `Your application for "${application.trial.title}" has been updated.`,
      link: `/dashboard/player/trials`,
    }
  });

  return NextResponse.json({ success: true });
}