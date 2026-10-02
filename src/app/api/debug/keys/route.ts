import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  // Only admin can check
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    GROQ_API_KEY: process.env.GROQ_API_KEY
      ? `SET (starts with: ${process.env.GROQ_API_KEY.substring(0, 8)}...)`
      : "NOT SET",
    GEMINI_API_KEY: process.env.GEMINI_API_KEY
      ? `SET (starts with: ${process.env.GEMINI_API_KEY.substring(0, 8)}...)`
      : "NOT SET",
    RESEND_API_KEY: process.env.RESEND_API_KEY
      ? "SET"
      : "NOT SET",
    DATABASE_URL: process.env.DATABASE_URL
      ? "SET"
      : "NOT SET",
  });
}