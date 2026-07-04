import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { getUserSubscription } from "@/lib/subscription";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ tier: "FREE", isPro: false });
  }

  const subscription = await getUserSubscription(session.user.id);
  return NextResponse.json(subscription);
}
