import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { phone, code } = await req.json();

  const whatsappSession = await prisma.whatsAppSession.findUnique({
    where: { phoneNumber: phone }
  });

  if (!whatsappSession) {
    return NextResponse.json({ error: "Session not found. Please request a new code." }, { status: 404 });
  }

  if (whatsappSession.verifyCode !== code) {
    return NextResponse.json({ error: "Invalid code. Please try again." }, { status: 400 });
  }

  if (whatsappSession.verifyExpiry && new Date() > whatsappSession.verifyExpiry) {
    return NextResponse.json({ error: "Code expired. Please request a new one." }, { status: 400 });
  }

  // Mark as verified
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      whatsappNumber: phone,
      whatsappVerified: true,
    }
  });

  await prisma.whatsAppSession.update({
    where: { phoneNumber: phone },
    data: {
      verifyCode: null,
      verifyExpiry: null,
    }
  });

  return NextResponse.json({ success: true });
}