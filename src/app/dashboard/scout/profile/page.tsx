import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ScoutProfileForm from "./ScoutProfileForm";
import BackButton from "@/components/ui/BackButton";
import { requireActiveAccount } from "@/lib/checkAccountStatus";

export default async function ScoutProfilePage() {
  const { session, userId } = await requireActiveAccount();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true }
  });

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-8">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">Scout Profile</h1>
        <p className="text-[#8B949E] mt-1">Your public profile visible to players and academies.</p>
      </div>
      <ScoutProfileForm user={user} profile={user?.profile} />
    </div>
  );
}
