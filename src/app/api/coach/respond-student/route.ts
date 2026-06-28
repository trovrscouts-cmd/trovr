import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requestId, action } = await req.json();

  const request = await prisma.coachStudent.findUnique({ where: { id: requestId } });
  if (!request) return NextResponse.json({ error: "Request not found" }, { status: 404 });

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
