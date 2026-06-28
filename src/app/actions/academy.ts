"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateAcademyProfile(data: any) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    const { organization, establishedYear, bcciAffiliated, facilities, coverPhoto } = data;

    await prisma.profile.upsert({
      where: { userId: session.user.id },
      update: {
        organization,
        establishedYear: establishedYear ? parseInt(establishedYear) : null,
        bcciAffiliated: bcciAffiliated === "true",
        facilities,
        coverPhoto: coverPhoto || null,
      },
      create: {
        userId: session.user.id,
        organization,
        establishedYear: establishedYear ? parseInt(establishedYear) : null,
        bcciAffiliated: bcciAffiliated === "true",
        facilities,
        coverPhoto: coverPhoto || null,
      }
    });

    revalidatePath("/dashboard/academy/profile");
    revalidatePath("/dashboard/academy");
    
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update academy profile:", error);
    return { success: false, error: "Database error occurred." };
  }
}

export async function inviteToRoster(playerId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    const academyId = session.user.id;

    // Check if already in roster
    const existing = await prisma.academyRoster.findFirst({
      where: { academyId, playerId }
    });

    if (existing) {
      return { success: false, error: "Player is already in your roster." };
    }

    await prisma.academyRoster.create({
      data: {
        academyId,
        playerId,
        status: "INVITED"
      }
    });

    revalidatePath("/dashboard/academy/roster");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to invite to roster:", error);
    return { success: false, error: "Database error occurred." };
  }
}

export async function updateRosterStatus(rosterId: string, status: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    await prisma.academyRoster.update({
      where: { id: rosterId },
      data: { status }
    });

    revalidatePath("/dashboard/academy/roster");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update roster status:", error);
    return { success: false, error: "Database error occurred." };
  }
}
