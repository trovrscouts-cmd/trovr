import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requestId, action } = await req.json();

  const request = await prisma.coachStudent.findUnique({ where: { id: requestId } });
  if (!request) return NextResponse.json({ error: "Request not found" }, { status: 404 });

  // Check student limit before accepting
  if (action === "accept") {
    const coachProfile = await prisma.coachProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (coachProfile) {
      const sub = await getUserSubscription(session.user.id);

      if (sub.isFree) {
        const currentStudentCount = await prisma.coachStudent.count({
          where: { coachId: coachProfile.id, status: "ACCEPTED" }
        });

        if (currentStudentCount >= FREE_LIMITS.coach.maxStudents) {
          return NextResponse.json({
            error: `Free plan limit: ${FREE_LIMITS.coach.maxStudents} students. Upgrade to Pro for unlimited students.`,
            upgradeRequired: true,
          }, { status: 403 });
        }
      }
    }
  }

  await prisma.coachStudent.update({
    where: { id: requestId },
    data: { status: action === "accept" ? "ACCEPTED" : "REJECTED" }
  });

  await prisma.notification.create({
    data: {
      userId: request.playerId,
      type: "COACH_RESPONSE",
      title: action === "accept" ? "Coach request accepted!" : "Coach request declined",
      content: `Your coach request has been ${action}ed.`,
      link: `/dashboard/player/profile`,
    }
  });

  return NextResponse.json({ success: true });
}