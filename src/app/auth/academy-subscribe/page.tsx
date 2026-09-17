import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import AcademySubscribeClient from "./AcademySubscribeClient";

export default async function AcademySubscribePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, accountStatus: true, name: true, email: true }
  });

  if (!user) redirect("/auth/signin");
  if (user.role !== "ACADEMY") redirect("/auth/setup");

  // If already active (paid), go to dashboard
  if (user.accountStatus === "ACTIVE") {
    redirect("/dashboard/academy");
  }

  return (
    <AcademySubscribeClient
      userName={user.name || ""}
      userEmail={user.email || ""}
    />
  );
}