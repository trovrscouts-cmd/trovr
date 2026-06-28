"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function deleteAccount() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Delete the user from the database. 
  // Cascading deletes in Prisma will handle related tables like Profile, Session, Account, etc.
  await prisma.user.delete({
    where: { id: session.user.id }
  });

  // Return success so the client can sign out
  return { success: true };
}
