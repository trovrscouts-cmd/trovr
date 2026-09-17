import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature || !process.env.RAZORPAY_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      console.error("Invalid webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);
    console.log("Webhook event received:", event.event);

    const subscriptionEntity = event.payload?.subscription?.entity;
    const notes = subscriptionEntity?.notes;
    const userId = notes?.userId;
    const billingPeriod = notes?.billingPeriod;

    if (!userId) {
      console.error("No userId in webhook notes");
      return NextResponse.json({ received: true }); // Still return 200 to Razorpay
    }

    switch (event.event) {
      case "subscription.activated":
      case "subscription.charged": {
        // Calculate expiry date
        const currentEnd = subscriptionEntity?.current_end;
        let expiresAt: Date;

        if (currentEnd) {
          expiresAt = new Date(currentEnd * 1000);
        } else {
          // Fallback: add 30 days for monthly, 365 for annual
          expiresAt = new Date();
          if (billingPeriod === "annual") {
            expiresAt.setDate(expiresAt.getDate() + 365);
          } else {
            expiresAt.setDate(expiresAt.getDate() + 30);
          }
        }

        await prisma.user.update({
          where: { id: userId },
          data: {
            subscriptionTier: "PRO",
            subscriptionStatus: "ACTIVE",
            subscriptionExpiresAt: expiresAt,
            subscriptionPeriod: billingPeriod || "monthly",
            razorpaySubscriptionId: subscriptionEntity?.id,

            // Activate academy accounts that were pending payment
            accountStatus: "ACTIVE",
          }
        });

        // Record payment
        const paymentEntity = event.payload?.payment?.entity;
        if (paymentEntity?.amount) {
          await prisma.payment.create({
            data: {
              userId,
              amount: Math.round(paymentEntity.amount / 100),
              currency: paymentEntity.currency || "INR",
              status: "SUCCESS",
              type: "SUBSCRIPTION",
              razorpayId: paymentEntity.id,
            }
          });
        }

        // Send notification to user
        await prisma.notification.create({
          data: {
            userId,
            type: "SUBSCRIPTION",
            title: event.event === "subscription.activated"
              ? "Welcome to Trovr Pro! 🎉"
              : "Pro subscription renewed! ✓",
            content: event.event === "subscription.activated"
              ? "Your Pro subscription is now active. All Pro features are unlocked. Enjoy!"
              : `Your Pro subscription has been renewed. Next renewal: ${expiresAt.toLocaleDateString("en-IN")}`,
            link: `/dashboard/${notes?.role?.toLowerCase()}`,
          }
        });

        console.log(`Subscription activated for user ${userId}, expires ${expiresAt}`);
        break;
      }

      case "subscription.cancelled": {
        // Keep PRO until expiry date — don't immediately downgrade
        await prisma.user.update({
          where: { id: userId },
          data: { subscriptionStatus: "CANCELLED" }
        });

        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { subscriptionExpiresAt: true }
        });

        await prisma.notification.create({
          data: {
            userId,
            type: "SUBSCRIPTION",
            title: "Subscription cancelled",
            content: `Your Pro subscription has been cancelled. You will retain Pro access until ${user?.subscriptionExpiresAt?.toLocaleDateString("en-IN") || "the end of your billing period"}.`,
            link: `/pricing`,
          }
        });
        break;
      }

      case "subscription.expired": {
        // Get user role to check if academy
        const expiredUser = await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true }
        });

        await prisma.user.update({
          where: { id: userId },
          data: {
            subscriptionTier: "FREE",
            subscriptionStatus: "EXPIRED",

            // Academy goes back to pending payment state
            accountStatus:
              expiredUser?.role === "ACADEMY"
                ? "PENDING_PAYMENT"
                : "ACTIVE",
          }
        });

        await prisma.notification.create({
          data: {
            userId,
            type: "SUBSCRIPTION",
            title: "Pro subscription expired",
            content: "Your Pro subscription has expired. Upgrade again to re-access Pro features.",
            link: `/pricing`,
          }
        });
        break;
      }

      case "subscription.completed": {
        // Downgrade to free
        await prisma.user.update({
          where: { id: userId },
          data: {
            subscriptionTier: "FREE",
            subscriptionStatus: "EXPIRED",
          }
        });

        await prisma.notification.create({
          data: {
            userId,
            type: "SUBSCRIPTION",
            title: "Pro subscription expired",
            content: "Your Pro subscription has expired. Upgrade again to re-access Pro features.",
            link: `/pricing`,
          }
        });
        break;
      }

      case "subscription.halted": {
        // Payment failed multiple times
        await prisma.user.update({
          where: { id: userId },
          data: { subscriptionStatus: "HALTED" }
        });

        await prisma.notification.create({
          data: {
            userId,
            type: "SUBSCRIPTION",
            title: "Payment failed — subscription halted",
            content: "We could not process your subscription payment. Please update your payment method.",
            link: `/pricing`,
          }
        });
        break;
      }

      case "subscription.pending": {
        console.log("Subscription pending for user", userId);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    // Always return 200 to Razorpay even on our errors — otherwise Razorpay retries
    return NextResponse.json({ received: true, error: error.message });
  }
}