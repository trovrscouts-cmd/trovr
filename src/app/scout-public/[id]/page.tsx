import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import BackButton from "@/components/ui/BackButton";
import ReportButton from "@/components/ui/ReportButton";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import { MapPin, Briefcase, ShieldCheck } from "lucide-react";

export default async function ScoutPublicProfile({
  params
}: {
  params: { id: string }
}) {
  const { id } = await params;
  const session = await auth();

  // Must be logged in
  if (!session?.user?.id) {
    redirect(`/auth/signin?callbackUrl=/scout-public/${id}`);
  }

  const viewerRole = (session.user as any).role;
  const isOwner = session.user.id === id;

  // Access control:
  // Players can ONLY see a scout's basic profile if that scout messaged them first
  if (!isOwner && viewerRole === "PLAYER") {
    const scoutMessaged = await prisma.message.findFirst({
      where: {
        senderId: id,
        conversation: {
          participants: {
            some: { userId: session.user.id }
          }
        }
      }
    });
    if (!scoutMessaged) {
      redirect("/dashboard/player");
    }
  }

  // Coaches cannot browse scout profiles
  if (!isOwner && viewerRole === "COACH") {
    redirect("/dashboard/coach");
  }

  const scout = await prisma.user.findUnique({
    where: { id, role: "SCOUT" },
    include: { profile: true }
  });

  if (!scout) notFound();

  const profile = scout.profile;

  return (
    <div className="min-h-screen bg-background pb-20 max-w-3xl mx-auto px-4 pt-8">
      <BackButton />

      <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6 flex items-center gap-5 mb-6">
        <div className="w-20 h-20 rounded-full bg-card overflow-hidden flex items-center justify-center text-3xl font-bold text-muted-foreground border-4 border-background flex-shrink-0">
          {scout.image
            ? <img src={scout.image} className="w-full h-full object-cover" alt="" />
            : scout.name?.charAt(0)
          }
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-heading font-bold text-white">{scout.name}</h1>
            <VerifiedBadges isVerified={profile?.isVerified} role="SCOUT" />
          </div>
          {profile?.organization && (
            <p className="text-muted-foreground flex items-center gap-1 mt-1">
              <Briefcase className="w-4 h-4" /> {profile.organization}
            </p>
          )}
          {(profile?.city || profile?.state) && (
            <p className="text-muted-foreground text-sm flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {[profile.city, profile.state].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
      </div>

      {/* Only show basic info to players — they just need to know who messaged them */}
      {viewerRole === "PLAYER" && (
        <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 mb-4">
          <p className="text-[#8B949E] text-sm">
            This scout has reached out to you regarding your cricket profile.
            They work at <strong className="text-white">{profile?.organization || "a scouting organization"}</strong>.
          </p>
        </div>
      )}

      {profile?.bio && viewerRole !== "PLAYER" && (
        <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5 mb-4">
          <h3 className="text-white font-bold mb-2">About</h3>
          <p className="text-[#8B949E] text-sm leading-relaxed">{profile.bio}</p>
        </div>
      )}

      {!isOwner && (
        <div className="flex justify-end mt-4">
          <ReportButton
            reportedUserId={scout.id}
            reportedUserName={scout.name || "this scout"}
          />
        </div>
      )}
    </div>
  );
}