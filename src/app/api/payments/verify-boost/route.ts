import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    // Verify signature if we have secret
    if (process.env.RAZORPAY_KEY_SECRET && razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      const body_str = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body_str.toString())
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
    }

    // Give 7 days boost
    const boostedUntil = new Date();
    boostedUntil.setDate(boostedUntil.getDate() + 7);

    // Save to DB
    await prisma.profile.update({
      where: { userId: session.user.id },
      data: { boostedUntil }
    });

    await prisma.payment.create({
      data: {
        userId: session.user.id,
        amount: 299,
        type: "BOOST",
        razorpayId: razorpay_payment_id || "mock_payment",
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Razorpay Verification Error:", error);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}
