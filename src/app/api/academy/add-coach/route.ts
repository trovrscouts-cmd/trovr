import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { coachEmail } = await req.json();
    if (!coachEmail) return NextResponse.json({ error: "Coach email is required" }, { status: 400 });

    const coach = await prisma.user.findUnique({
      where: { email: coachEmail },
      include: { coachProfile: true }
    });

    if (!coach) {
      return NextResponse.json({ error: "No user found with that email address." }, { status: 404 });
    }

    if (coach.role !== "COACH") {
      return NextResponse.json({
        error: `This user is registered as a ${coach.role?.toLowerCase()}, not a coach. They must sign up as a Coach.`
      }, { status: 400 });
    }

    // Check if already invited
    const existing = await (prisma as any).academyCoach.findFirst({
      where: { academyId: session.user.id, coachId: coach.id }
    });

    if (existing) {
      return NextResponse.json({ error: "This coach has already been invited to your academy." }, { status: 400 });
    }

    // Create invitation (DO NOT set academyId on their profile)
    await (prisma as any).academyCoach.create({
      data: {
        academyId: session.user.id,
        coachId: coach.id,
        status: "PENDING"
      }
    });

    // Notify coach
    await prisma.notification.create({
      data: {
        userId: coach.id,
        type: "ACADEMY_COACH_INVITE",
        title: "Academy Invitation",
        content: `An academy has invited you to join their coaching staff. Check your dashboard to accept or decline.`,
        link: `/dashboard/coach`,
      }
    });

    return NextResponse.json({ success: true, message: "Invitation sent to coach." });
  } catch (error: any) {
    console.error("Add coach error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
