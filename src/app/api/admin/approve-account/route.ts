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

  // Send email notification
  if (process.env.RESEND_API_KEY) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);

      if (action === "approve") {
        await resend.emails.send({
          from: "Trovr <noreply@trovr.in>",
          to: user.email!,
          subject: "Your Trovr account is approved! 🎉",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0D1F0F; color: white; padding: 40px; border-radius: 16px;">
              <h1 style="color: #FF6B1A; margin-bottom: 8px;">Welcome to Trovr! 🏏</h1>
              <p style="color: #C8D5C9; font-size: 16px; margin-bottom: 24px;">
                Hi ${user.name}, your <strong>${user.role?.toLowerCase()}</strong> account has been approved and is now active.
              </p>
              <a href="https://www.trovr.in/auth/signin" style="display: inline-block; background: #FF6B1A; color: white; padding: 14px 28px; border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 16px;">
                Sign In to Your Dashboard →
              </a>
              <p style="color: #8B949E; font-size: 14px; margin-top: 24px;">
                If you have any questions, reply to this email or contact us at support@trovr.in
              </p>
            </div>
          `
        });
      } else {
        await resend.emails.send({
          from: "Trovr <noreply@trovr.in>",
          to: user.email!,
          subject: "Update on your Trovr application",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0D1F0F; color: white; padding: 40px; border-radius: 16px;">
              <h1 style="color: #FF6B1A; margin-bottom: 8px;">Application Update</h1>
              <p style="color: #C8D5C9; font-size: 16px; margin-bottom: 16px;">
                Hi ${user.name}, unfortunately your ${user.role?.toLowerCase()} application was not approved at this time.
              </p>
              <p style="color: #C8D5C9; font-size: 16px; margin-bottom: 24px;">
                This may be due to insufficient verification documents. Please email us to appeal or re-apply with additional documentation.
              </p>
              <a href="mailto:support@trovr.in?subject=Appeal - ${user.email}" style="display: inline-block; background: #FF6B1A; color: white; padding: 14px 28px; border-radius: 12px; text-decoration: none; font-weight: bold;">
                Contact Support
              </a>
            </div>
          `
        });
      }
    } catch (emailError) {
      console.error("Failed to send approval email:", emailError);
      // Don't fail the whole request if email fails
    }
  }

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