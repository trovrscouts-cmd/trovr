import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId, action } = await req.json();

  if (!userId || !["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true }
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const newStatus = action === "approve" ? "ACTIVE" : "REJECTED";

  await prisma.user.update({
    where: { id: userId },
    data: { accountStatus: newStatus }
  });

  // Also update profile verification status if approving
  if (action === "approve") {
    await prisma.profile.updateMany({
      where: { userId },
      data: { verificationStatus: "APPROVED", isVerified: true }
    });
  }

  // Notify the user
  await prisma.notification.create({
    data: {
      userId,
      type: "ACCOUNT_APPROVAL",
      title: action === "approve"
        ? `Your ${user.role?.toLowerCase()} account is approved! 🎉`
        : "Account application update",
      content: action === "approve"
        ? `Welcome to Trovr! Your account is now active. Sign in to access your dashboard and start using all features.`
        : "Your application was not approved at this time. Please email support@trovr.in for more information.",
      link: action === "approve" ? `/dashboard/${user.role?.toLowerCase()}` : "/",
    }
  });

  // Log admin action
  await prisma.adminLog.create({
    data: {
      adminId: session.user.id!,
      action: action === "approve" ? "APPROVE_ACCOUNT" : "REJECT_ACCOUNT",
      targetId: userId,
      details: `${action}d ${user.role?.toLowerCase()} account for ${user.name} (${user.email})`,
    }
  });

  return NextResponse.json({ success: true, status: newStatus });
}