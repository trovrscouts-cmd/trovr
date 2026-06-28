import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ProfileForm from "./ProfileForm";
import BackButton from "@/components/ui/BackButton";

export default async function PlayerProfilePage() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true }
  });

  if (!user) return null;

  const academies = await prisma.user.findMany({
    where: { role: "ACADEMY" },
    select: { id: true, name: true, profile: { select: { organization: true, city: true, state: true } } }
  });

  const coaches = await prisma.user.findMany({
    where: { role: "COACH" },
    include: { coachProfile: true },
  });

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Edit Profile</h1>
        <p className="text-muted-foreground">Manage your public persona and cricket details.</p>
      </div>

      <ProfileForm 
        academies={academies}
        coaches={coaches}
        user={{
          name: user.name || "",
          phone: user.phone || "",
          image: user.image || "",
          gender: user.gender || "",
        }}
        profile={{
          dateOfBirth: user.profile?.dob ? user.profile.dob.toISOString().split('T')[0] : "",
          city: user.profile?.city || "",
          state: user.profile?.state || "",
          playerRole: user.profile?.playerRole || "",
          battingStyle: user.profile?.battingStyle || "",
          bowlingStyle: user.profile?.bowlingStyle || "",
          bowlingSpeedKmh: user.profile?.bowlingSpeedKmh || "",
          bio: user.profile?.bio || "",
          coverPhoto: user.profile?.coverPhoto || "",
          academyId: user.profile?.academyId || "",
          coachId: "", 
        }}
      />
    </div>
  );
}
