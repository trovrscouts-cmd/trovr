import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { profileId, action } = await req.json();
  const approved = action === "approve";

  // profileId is the Profile record id
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: { user: true }
  });

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  // Update the profile verification status
  await prisma.profile.update({
    where: { id: profileId },
    data: {
      verificationStatus: approved ? "APPROVED" : "REJECTED",
      isVerified: approved,
    }
  });

  // For coaches, also update coachProfile.isVerified
  if (profile.user.role === "COACH") {
    await prisma.coachProfile.upsert({
      where: { userId: profile.userId },
      update: { isVerified: approved, verificationStatus: approved ? "APPROVED" : "REJECTED" },
      create: { userId: profile.userId, isVerified: approved, verificationStatus: approved ? "APPROVED" : "REJECTED" }
    });
  }

  // Notify user
  await prisma.notification.create({
    data: {
      userId: profile.userId,
      type: "VERIFICATION_UPDATE",
      title: approved ? "You're verified! 🎉" : "Verification unsuccessful",
      content: approved
        ? "Your account has been verified by Trovr admin. Your verified badge is now live on your profile."
        : "Your verification was unsuccessful. Please update your ID proof and try again.",
      link: `/dashboard/${profile.user.role?.toLowerCase()}/profile`,
    }
  });

  // Log
  if (session?.user?.id) {
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id,
        action: approved ? "VERIFY_USER" : "REJECT_USER",
        targetId: profile.userId,
        details: `${action}d verification for ${profile.user.name} (${profile.user.role})`,
      }
    });
  }

  return NextResponse.json({ success: true });
}
