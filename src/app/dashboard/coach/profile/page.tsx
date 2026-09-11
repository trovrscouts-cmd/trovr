import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import CoachProfileForm from "./CoachProfileForm";
import { requireActiveAccount } from "@/lib/checkAccountStatus";

export default async function CoachProfilePage() {
  const { session, userId } = await requireActiveAccount();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { coachProfile: true }
  });

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Coach Profile</h1>
        <p className="text-muted-foreground">Manage your coaching details and certifications.</p>
      </div>

      <CoachProfileForm 
        user={{
          name: user.name || "",
          image: user.image || "",
        }}
        profile={user.coachProfile || {}}
      />
    </div>
  );
}
