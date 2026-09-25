import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, name: true, email: true, password: true }
    });

    // Always return success to prevent email enumeration
    if (!user || !user.password) {
      return NextResponse.json({ success: true });
    }

    // Generate secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Delete any existing tokens for this email
    await prisma.passwordResetToken.deleteMany({
      where: { email: email.toLowerCase() }
    });

    await prisma.passwordResetToken.create({
      data: {
        email: email.toLowerCase(),
        token,
        expiresAt,
      }
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;

    if (process.env.RESEND_API_KEY) {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: "Trovr <noreply@trovr.in>",
        to: email,
        subject: "Reset your Trovr password",
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0D1F0F; color: white; padding: 40px; border-radius: 16px;">
            <h1 style="color: #FF6B1A; margin-bottom: 8px;">Reset your password</h1>
            <p style="color: #C8D5C9; font-size: 16px; margin-bottom: 8px;">
              Hi ${user.name || "there"},
            </p>
            <p style="color: #C8D5C9; font-size: 16px; margin-bottom: 24px;">
              We received a request to reset your password. Click the button below to set a new password. This link expires in 1 hour.
            </p>
            <a href="${resetUrl}" style="display: inline-block; background: #FF6B1A; color: white; padding: 14px 28px; border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 16px;">
              Reset Password →
            </a>
            <p style="color: #8B949E; font-size: 14px; margin-top: 24px;">
              If you didn't request this, ignore this email. Your password won't change.
            </p>
            <p style="color: #8B949E; font-size: 12px; margin-top: 16px;">
              Or copy this link: ${resetUrl}
            </p>
          </div>
        `
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Failed to send reset email" }, { status: 500 });
  }
}