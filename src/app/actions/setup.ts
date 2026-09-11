"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function setRole(role: string) {
  try {
    const session = await auth();

    if (!session?.user?.id && !session?.user?.email) {
      return { error: "Not authenticated" };
    }

    const validRoles = ["PLAYER", "COACH", "SCOUT", "ACADEMY"];
    if (!validRoles.includes(role.toUpperCase())) {
      return { error: "Invalid role selected" };
    }

    const upperRole = role.toUpperCase();

    let user;
    if (session.user.id) {
      user = await prisma.user.findUnique({ where: { id: session.user.id } });
    }
    if (!user && session.user.email) {
      user = await prisma.user.findUnique({ where: { email: session.user.email } });
    }

    if (!user) {
      return { error: "User not found. Please sign in again." };
    }

    // Scouts and coaches need to provide professional details before admin review
    const requiresProfessionalDetails = upperRole === "SCOUT" || upperRole === "COACH";
    const accountStatus = requiresProfessionalDetails ? "PENDING_DETAILS" : "ACTIVE";

    await prisma.user.update({
      where: { id: user.id },
      data: { role: upperRole, accountStatus },
    });

    // Create profile
    const existingProfile = await prisma.profile.findUnique({ where: { userId: user.id } });
    if (!existingProfile) {
      await prisma.profile.create({ data: { userId: user.id } });
    }

    // Create CoachProfile for coaches
    if (upperRole === "COACH") {
      const existingCoachProfile = await prisma.coachProfile.findUnique({ where: { userId: user.id } });
      if (!existingCoachProfile) {
        await prisma.coachProfile.create({ data: { userId: user.id } });
      }
    }

    return {
      success: true,
      role: upperRole,
      requiresProfessionalDetails,
    };
  } catch (error: any) {
    console.error("Set role error:", error);
    return { error: "Failed to set role: " + error.message };
  }
}