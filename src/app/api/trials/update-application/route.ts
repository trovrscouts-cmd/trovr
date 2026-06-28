import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { applicationId, status } = await req.json();

  const application = await prisma.trialApplication.update({
    where: { id: applicationId },
    data: { status },
    include: { trial: true }
  });

  await prisma.notification.create({
    data: {
      userId: application.playerId,
      type: "TRIAL_UPDATE",
      title: status === "ACCEPTED" ? "Trial application accepted!" : status === "REJECTED" ? "Trial application update" : "Trial application status updated",
      content: `Your application for "${application.trial.title}" is now: ${status}`,
      link: `/dashboard/player/trials`,
    }
  });

  return NextResponse.json({ success: true });
}
