import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { phone } = await req.json();
  if (!phone) {
    return NextResponse.json({ error: "Phone number required" }, { status: 400 });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.whatsAppSession.upsert({
    where: { phoneNumber: phone },
    update: {
      userId: session.user.id,
      verifyCode: code,
      verifyExpiry: expiry,
    },
    create: {
      phoneNumber: phone,
      userId: session.user.id,
      verifyCode: code,
      verifyExpiry: expiry,
    }
  });

  // Send via WhatsApp API
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    await fetch(
      `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone,
          type: "text",
          text: {
            body: `Your Trovr verification code is: *${code}*\n\nThis code expires in 10 minutes. Do not share it with anyone.`
          }
        })
      }
    );
  } else {
    // Development mode — log the code
    console.log(`[WhatsApp Dev] Code for ${phone}: ${code}`);
  }

  return NextResponse.json({ success: true });
}