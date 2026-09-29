import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId, action, role } = await req.json();
  const isVerified = action === "verify";

  // Update profile isVerified
  await prisma.profile.updateMany({
    where: { userId },
    data: {
      isVerified,
      verificationStatus: isVerified ? "APPROVED" : "PENDING",
    }
  });

  // For coaches also update coachProfile
  if (role === "COACH") {
    await prisma.coachProfile.updateMany({
      where: { userId },
      data: { isVerified }
    });
  }

  // Notify user
  await prisma.notification.create({
    data: {
      userId,
      type: "VERIFICATION",
      title: isVerified
        ? "Trovr Verified badge granted! ✓"
        : "Trovr Verified badge removed",
      content: isVerified
        ? "Congratulations! You now have the Trovr Verified badge on your profile."
        : "Your Trovr Verified badge has been removed by admin.",
      link: `/dashboard/${role.toLowerCase()}/profile`,
    }
  });

  await prisma.adminLog.create({
    data: {
      adminId: session.user.id!,
      action: isVerified ? "GRANT_VERIFIED_BADGE" : "REMOVE_VERIFIED_BADGE",
      targetId: userId,
      details: `${action}d Trovr Verified badge for ${role}`,
    }
  });

  return NextResponse.json({ success: true });
}