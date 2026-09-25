import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Clock, CheckCircle2, Mail, FileCheck } from "lucide-react";
import PendingApprovalClient from "./PendingApprovalClient";

export default async function PendingApprovalPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      role: true,
      accountStatus: true,
      name: true,
      email: true,
      organization: true,
      jobTitle: true,
    }
  });

  if (!user) redirect("/auth/signin");
  if (user.accountStatus === "ACTIVE") redirect(`/dashboard/${user.role?.toLowerCase()}`);
  if (user.accountStatus === "PENDING_DETAILS") redirect("/auth/professional-details");

  return (
    <PendingApprovalClient
      name={user.name || ""}
      email={user.email || ""}
      role={user.role || ""}
      accountStatus={user.accountStatus || "PENDING_APPROVAL"}
      organization={user.organization || ""}
      jobTitle={user.jobTitle || ""}
    />
  );
}