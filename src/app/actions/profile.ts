"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateProfile(data: any) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    const {
      name, phone, image,
      dateOfBirth, city, state, playerRole,
      battingStyle, bowlingStyle, bowlingSpeedKmh,
      bio, coverPhoto
    } = data;

    // Specific validation with clear messages
    if (!name || name.trim() === "") {
      return { success: false, error: "Full name is required." };
    }
    if (!city || city.trim() === "") {
      return { success: false, error: "City is required." };
    }
    if (!state || state.trim() === "") {
      return { success: false, error: "State is required." };
    }
    if (bowlingSpeedKmh && parseInt(bowlingSpeedKmh) > 165) {
      return { success: false, error: "Bowling speed cannot exceed 165 km/h." };
    }
    if (bowlingSpeedKmh && parseInt(bowlingSpeedKmh) < 0) {
      return { success: false, error: "Bowling speed cannot be negative." };
    }
    if (phone && !/^\+?[0-9\s-]{7,15}$/.test(phone)) {
      return { success: false, error: "Please enter a valid phone number." };
    }

    try {

    await prisma.$transaction(async (tx) => {
      // Update User
      await tx.user.update({
        where: { id: session?.user?.id },
        data: {
          name,
          phone: phone || null,
          image: image || null,
          gender: data.gender || null,
        }
      });

      const existingProfile = await tx.profile.findUnique({ where: { userId: session?.user?.id as string } });
      const oldAcademyId = existingProfile?.academyId;

      // Update or Create Profile
      await tx.profile.upsert({
        where: { userId: session?.user?.id as string },
        update: {
          dob: dateOfBirth ? new Date(dateOfBirth) : null,
          city,
          state,
          playerRole,
          battingStyle,
          bowlingStyle,
          bowlingSpeedKmh: bowlingSpeedKmh ? parseInt(bowlingSpeedKmh) : null,
          bio,
          coverPhoto: coverPhoto || null,
          academyId: data.academyId || null,
          academyVerified: data.academyId === oldAcademyId ? existingProfile?.academyVerified : false,
          // Reset verification if they upload a new proof
          highestMatchLevel: data.highestMatchLevel || null,
            highestLevelProofUrl: data.highestLevelProofUrl || null,
            highestLevelVerified: (() => {
              if (!data.highestLevelProofUrl) return false;
              if (data.highestLevelProofUrl === existingProfile?.highestLevelProofUrl) {
                return existingProfile?.highestLevelVerified || false;
              }
              return false;
            })(),
          
        },
        create: {
          userId: session?.user?.id as string,
          dob: dateOfBirth ? new Date(dateOfBirth) : null,
          city,
          state,
          playerRole,
          battingStyle,
          bowlingStyle,
          bowlingSpeedKmh: bowlingSpeedKmh ? parseInt(bowlingSpeedKmh) : null,
          bio,
          coverPhoto: coverPhoto || null,
          academyId: data.academyId || null,
          academyVerified: false,
        }
      });

      if (data.academyId && data.academyId !== oldAcademyId) {
        await tx.notification.create({
          data: {
            userId: data.academyId,
            type: "ACADEMY_ENROLLMENT",
            title: "New Player Enrollment",
            content: `${name} has listed your academy on their profile. Verify them to display the badge.`,
            link: `/dashboard/academy/roster`,
          }
        });
      }

      if (data.coachIds && Array.isArray(data.coachIds) && data.coachIds.length > 0) {
        for (const coachUserId of data.coachIds) {
          const coachProfile = await tx.coachProfile.findUnique({ where: { userId: coachUserId } });
          if (coachProfile) {
            const existingStudent = await tx.coachStudent.findFirst({
              where: { coachId: coachProfile.id, playerId: session?.user?.id as string }
            });

            if (!existingStudent) {
              await tx.coachStudent.create({
                data: {
                  coachId: coachProfile.id,
                  playerId: session?.user?.id as string,
                  status: "PENDING"
                }
              });

              await tx.notification.create({
                data: {
                  userId: coachUserId,
                  type: "SYSTEM",
                  title: "New Coach Request",
                  content: `${name} has requested to add you as their coach.`,
                  link: `/dashboard/coach`,
                }
              });
            }
          }
        }
      }
    });

    } catch (dbError: any) {
      console.error("Database error during profile update:", dbError);
      if (dbError.code === "P2002") {
        return { success: false, error: "This phone number is already registered to another account." };
      }
      return { success: false, error: "A database error occurred. Please try again." };
    }

    revalidatePath("/dashboard/player/profile");
    revalidatePath("/dashboard/player");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update profile:", error);
    return { success: false, error: "An unexpected error occurred: " + error.message };
  }
}