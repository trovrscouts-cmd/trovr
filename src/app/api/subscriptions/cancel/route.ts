import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "dummy_key",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "dummy_secret",
});

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { razorpaySubscriptionId: true, subscriptionStatus: true }
    });

    if (!user?.razorpaySubscriptionId) {
      return NextResponse.json({ error: "No active subscription found" }, { status: 400 });
    }

    if (user.subscriptionStatus !== "ACTIVE") {
      return NextResponse.json({ error: "Subscription is not active" }, { status: 400 });
    }

    // Cancel at end of billing period (cancel_at_cycle_end = 1)
    await (razorpay.subscriptions as any).cancel(
      user.razorpaySubscriptionId,
      { cancel_at_cycle_end: 1 }
    );

    await prisma.user.update({
      where: { id: session.user.id },
      data: { subscriptionStatus: "CANCELLED" }
    });

    return NextResponse.json({
      success: true,
      message: "Subscription cancelled. You retain Pro access until the end of your billing period."
    });
  } catch (error: any) {
    console.error("Cancel subscription error:", error);
    return NextResponse.json({ error: "Failed to cancel subscription" }, { status: 500 });
  }
}
