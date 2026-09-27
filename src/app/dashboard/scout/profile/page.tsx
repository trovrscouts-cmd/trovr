import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import ScoutProfileForm from "./ScoutProfileForm";
import { requireActiveAccount } from "@/lib/checkAccountStatus";

export const dynamic = "force-dynamic";

export default async function ScoutProfilePage() {
  const { session, userId } = await requireActiveAccount();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true }
  });

  if (!user) redirect("/auth/signin");

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-8">
      <BackButton href="/dashboard/scout" />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Scout Profile</h1>
        <p className="text-muted-foreground">Manage your scouting details.</p>
      </div>
      <ScoutProfileForm
        user={{
          name: user.name || "",
          image: user.image || "",
          phone: user.phone || "",
          gender: user.gender || "",
          organization: user.organization || "",
          city: user.profile?.city || "",
          state: user.profile?.state || "",
          yearsOfExperience: user.jobTitle || "",
        }}
        profile={user.profile || {}}
      />
    </div>
  );
}