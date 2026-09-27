"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function registerUser(data: any) {
  try {
    const {
      email,
      password,
      name,
      role,
      location,
      playerRole,
      gender,
      phone,
    } = data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "An account already exists with this email address." };
    }

    // Check phone uniqueness if provided
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, "");

      const phoneExists = await prisma.user.findFirst({
        where: { phone: cleanPhone }
      });

      if (phoneExists) {
        return {
          error: "This phone number is already registered to another account."
        };
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const upperRole = role.toUpperCase();

    const requiresApproval =
      upperRole === "SCOUT" || upperRole === "COACH";

    const requiresPayment = upperRole === "ACADEMY";

    const accountStatus = requiresApproval
      ? "PENDING_DETAILS"
      : requiresPayment
      ? "PENDING_PAYMENT"
      : "ACTIVE";

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: upperRole,
        phone: phone ? phone.replace(/\D/g, "") : null,
        gender: gender || null,
        accountStatus,

        profile: {
          create: {
            city: location
              ? location.split(",")[0]?.trim()
              : null,

            state: location
              ? location.split(",")[1]?.trim()
              : null,

            playerRole: playerRole
              ? playerRole.toUpperCase()
              : null,
          }
        }
      },
    });

    // Create CoachProfile for coaches
    if (upperRole === "COACH") {
      await prisma.coachProfile.create({
        data: {
          userId: user.id
        }
      });
    }

    return {
      success: true,
      requiresApproval,
      requiresPayment,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  } catch (error: any) {
    console.error("Registration error:", error);
    return {
      error: "Something went wrong during registration."
    };
  }
}