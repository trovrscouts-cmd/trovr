"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateCoachProfile(data: any) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Not authenticated" };

    const userId = session.user.id;
    const { name, image, specialization, experienceYears, city, state, bio, coverPhoto, idProofUrl, certifications } = data;

    if (!name || name.trim() === "") {
      return { success: false, error: "Full name is required." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { name, image: image || null } });

      await tx.coachProfile.upsert({
        where: { userId },
        update: {
          specialization: specialization || null,
          yearsOfExp: experienceYears ? parseInt(experienceYears) : null,
          city: city || null,
          state: state || null,
          bio: bio || null,
          coverPhoto: coverPhoto || null,
          idProof: idProofUrl || null,
          certifications: certifications || null,
        },
        create: {
          userId,
          specialization: specialization || null,
          yearsOfExp: experienceYears ? parseInt(experienceYears) : null,
          city: city || null,
          state: state || null,
          bio: bio || null,
          coverPhoto: coverPhoto || null,
          idProof: idProofUrl || null,
          certifications: certifications || null,
        }
      });
    });

    revalidatePath("/dashboard/coach/profile");
    revalidatePath("/dashboard/coach");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update coach profile:", error);
    return { success: false, error: "Database error: " + error.message };
  }
}
