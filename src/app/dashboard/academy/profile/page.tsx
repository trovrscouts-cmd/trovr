import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import AcademyProfileForm from "./AcademyProfileForm";
import BackButton from "@/components/ui/BackButton";
import { requireAcademySubscription } from "@/lib/checkAccountStatus";

export default async function AcademyProfilePage() {
  const { session, userId } = await requireAcademySubscription();

  const academyId = userId;

  const user = await prisma.user.findUnique({
    where: { id: academyId },
    include: { profile: true }
  });

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Academy Profile</h1>
        <p className="text-muted-foreground">Manage your organization's public details and verification.</p>
      </div>

      <AcademyProfileForm initialData={{ ...user?.profile, gender: user?.gender }} />
    </div>
  );
}