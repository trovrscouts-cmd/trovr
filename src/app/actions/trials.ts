"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createTrialAnnouncement(data: any) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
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
