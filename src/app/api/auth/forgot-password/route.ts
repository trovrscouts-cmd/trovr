import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";
import { v4 as uuidv4 } from "uuid";

const resend = new Resend(process.env.RESEND_API_KEY || "re_dummy");

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Return 200 even if user not found for security (prevent email enumeration)
      return NextResponse.json({ success: true });
    }

    const token = uuidv4();
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour from now

    // Save token in DB
    await prisma.verificationToken.upsert({
      where: {
        identifier_token: {
          identifier: email,
          token: token,
        }
      },
      update: {
        token,
        expires,
      },
      create: {
        identifier: email,
        token,
        expires,
      }
    }).catch(async () => {
      // Fallback if unique constraint fails on identifier alone (though the schema uses @@unique([identifier, token]))
      // Let's just create a new one, but delete old ones for this identifier first to be clean
      await prisma.verificationToken.deleteMany({
        where: { identifier: email }
      });
      await prisma.verificationToken.create({
        data: {
          identifier: email,
          token,
          expires,
        }
      });
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/reset-password?token=${token}`;

    if (process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: "Trovr Support <onboarding@resend.dev>", // Replace with your verified domain in production
        to: email,
        subject: "Reset your Trovr password",
        html: `
          <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto;">
            <h2 style="color: #0D1F0F;">Password Reset</h2>
            <p>You requested a password reset for your Trovr account.</p>
            <p>Click the button below to set a new password. This link will expire in 1 hour.</p>
            <div style="margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #FF6B1A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reset Password</a>
            </div>
            <p style="color: #666; font-size: 14px;">If you didn't request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    } else {
      console.log("No RESEND_API_KEY found. Reset URL:", resetUrl);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
