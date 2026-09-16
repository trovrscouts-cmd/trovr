"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";

export async function addToShortlist(playerId: string) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    const scoutId = session.user.id;

    const sub = await getUserSubscription(scoutId);

    if (sub.isFree) {
      const count = await prisma.scoutShortlist.count({
        where: { scoutId }
      });

      if (count >= FREE_LIMITS.scout.maxShortlist) {
        return {
          success: false,
          error: `Free plan limit: ${FREE_LIMITS.scout.maxShortlist} players in shortlist. Upgrade to Pro for unlimited shortlisting.`,
          upgradeRequired: true,
        };
      }
    }

    const existing = await prisma.scoutShortlist.findFirst({
      where: { scoutId, playerId }
    });

    if (existing) {
      return { success: false, error: "Player is already in your shortlist." };
    }

    await prisma.scoutShortlist.create({
      data: { scoutId, playerId, status: "SAVED" }
    });

    // Notify player they've been shortlisted (nice bonus feature)
    await prisma.notification.create({
      data: {
        userId: playerId,
        type: "SHORTLISTED",
        title: "You've been shortlisted! 🎯",
        content: "A scout has added you to their shortlist.",
        link: `/dashboard/player`,
      }
    });

    revalidatePath("/dashboard/scout/discover");
    revalidatePath("/dashboard/scout/shortlist");
    revalidatePath("/dashboard/scout");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to add to shortlist - FULL ERROR:", error);
    return {
      success: false,
      error: "Could not save to shortlist: " + (error.message || "Unknown error")
    };
  }
}

export async function updateShortlistStatus(shortlistId: string, status: string) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    await prisma.scoutShortlist.update({
      where: { id: shortlistId },
      data: { status }
    });

    revalidatePath("/dashboard/scout/shortlist");

    return { success: true };
  } catch (error: any) {
    console.error("Failed to update status:", error);
    return { success: false, error: "Database error occurred." };
  }
}