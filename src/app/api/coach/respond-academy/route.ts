import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { invitationId, action } = await req.json(); // action: "accept" | "decline"

    const invitation = await (prisma as any).academyCoach.findUnique({
      where: { id: invitationId }
    });

    if (!invitation || invitation.coachId !== session.user.id) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    await (prisma as any).academyCoach.update({
      where: { id: invitationId },
      data: { status: action === "accept" ? "ACCEPTED" : "REJECTED" }
    });

    // Notify academy
    await prisma.notification.create({
      data: {
        userId: invitation.academyId,
        type: "COACH_RESPONSE",
        title: action === "accept" ? "Coach accepted your invitation!" : "Coach declined your invitation",
        content: `${session.user.name} has ${action}ed your academy coaching invitation.`,
        link: `/dashboard/academy/roster`,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Coach respond error:", error);
    return NextResponse.json({ error: "Failed to respond" }, { status: 500 });
  }
}
