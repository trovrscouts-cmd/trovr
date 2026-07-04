"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";

export async function createTrialAnnouncement(data: any) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    const role = (session.user as any).role?.toLowerCase();
    const { isPro } = await getUserSubscription(session.user.id);

    if (!isPro) {
      const limit = role === "scout" ? FREE_LIMITS.scout.maxTrialPostsPerMonth : FREE_LIMITS.academy.maxTrialPostsPerMonth;
      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);

      const count = await prisma.trialAnnouncement.count({
        where: {
          userId: session.user.id,
          createdAt: { gte: thisMonth }
        }
      });

      if (count >= limit) {
        return {
          success: false,
          error: `Free plan limit: ${limit} trial post${limit !== 1 ? "s" : ""} per month. Upgrade to Pro for unlimited trials.`,
          upgradeRequired: true,
        };
      }
    }

    const { title, description, date, location, eligibility, deadline, applyLink } = data;

    await prisma.trialAnnouncement.create({
      data: {
        userId: session.user.id,
        title,
        description,
        date: new Date(date),
        location,
        eligibility,
        deadline: new Date(deadline),
        applyLink: applyLink || null,
        status: "APPROVED" // Auto-approve for MVP
      }
    });

    revalidatePath("/dashboard/scout/trials");
    revalidatePath("/dashboard/academy");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create trial:", error);
    return { success: false, error: "Database error occurred." };
  }
}
