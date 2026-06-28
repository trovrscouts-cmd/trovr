"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function registerUser(data: any) {
  try {
    const { email, password, name, role, location, playerRole, gender } = data;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "User already exists with this email." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user and profile transactionally
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: role.toUpperCase(),
        gender: gender || null,
        profile: {
          create: {
            city: location ? location.split(",")[0]?.trim() : null,
            state: location ? location.split(",")[1]?.trim() : null,
            playerRole: playerRole ? playerRole.toUpperCase() : null,
          }
        }
      },
    });

    return { success: true, user: { id: user.id, email: user.email, role: user.role } };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "Something went wrong during registration." };
  }
}
