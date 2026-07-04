import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getPlanId } from "@/lib/subscription";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "dummy_key",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "dummy_secret",
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "You must be signed in to subscribe" }, { status: 401 });
    }

    const { billingPeriod } = await req.json();

    if (!["monthly", "annual"].includes(billingPeriod)) {
      return NextResponse.json({ error: "Invalid billing period" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, role: true, subscriptionTier: true, subscriptionStatus: true, razorpaySubscriptionId: true }
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (!user.role) return NextResponse.json({ error: "Please complete your account setup first" }, { status: 400 });

    // If already has active subscription, prevent creating another
    if (user.subscriptionTier === "PRO" && user.subscriptionStatus === "ACTIVE") {
      return NextResponse.json({ error: "You already have an active Pro subscription" }, { status: 400 });
    }

    // Get the correct plan ID
    let planId: string;
    try {
      planId = getPlanId(user.role, billingPeriod);
    } catch {
      return NextResponse.json({ error: "Subscription plan not available for your role" }, { status: 400 });
    }

    // Create subscription in Razorpay
    const subscription = await (razorpay.subscriptions as any).create({
      plan_id: planId,
      customer_notify: 1,
      quantity: 1,
      total_count: billingPeriod === "annual" ? 1 : 12,
      notes: {
        userId: user.id,
        role: user.role,
        email: user.email || "",
        billingPeriod,
      },
    });

    // Save the subscription ID immediately
    await prisma.user.update({
      where: { id: user.id },
      data: {
        razorpaySubscriptionId: subscription.id,
        subscriptionPeriod: billingPeriod,
      }
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      userEmail: user.email,
      userName: user.name,
      userRole: user.role,
      billingPeriod,
    });
  } catch (error: any) {
    console.error("Subscription creation error:", error);
    return NextResponse.json(
      { error: "Failed to create subscription. Please try again." },
      { status: 500 }
    );
  }
}
