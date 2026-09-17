import { auth } from "@/auth";

import { prisma } from "@/lib/prisma";

import { redirect } from "next/navigation";

export async function requireActiveAccount() {

  const session = await auth();

  if (!session?.user?.id) redirect("/auth/signin");

  const userId = (session as any).user.id as string;

  const user = await prisma.user.findUnique({

    where: { id: userId },

    select: { accountStatus: true, role: true }

  });

  if (!user) redirect("/auth/signin");

  if (user.role === "SCOUT" || user.role === "COACH") {

    if (user.accountStatus === "PENDING_DETAILS") {

      redirect("/auth/professional-details");

    }

    if (user.accountStatus === "PENDING_APPROVAL" || user.accountStatus === "REJECTED") {

      redirect("/pending-approval");

    }

  }

  return { session: session as any, userId };

}

export async function requireAcademySubscription() {
  const session = await auth();

  if (!session?.user?.id) redirect("/auth/signin");

  const userId = (session as any).user.id as string;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { accountStatus: true, role: true }
  });

  if (!user) redirect("/auth/signin");

  if (user.role === "ACADEMY" && user.accountStatus === "PENDING_PAYMENT") {
    redirect("/auth/academy-subscribe");
  }

  return { session: session as any, userId };
}