import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import BackButton from "@/components/ui/BackButton";
import ReportButton from "@/components/ui/ReportButton";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import { MapPin, Building2, Award, ShieldCheck, Users, Zap } from "lucide-react";

export default async function AcademyPublicProfile({
  params
}: {
  params: { id: string }
}) {
  const { id } = await params;
  const session = await auth();

  // Must be logged in
  if (!session?.user?.id) {
    redirect(`/auth/signin?callbackUrl=/academy-public/${id}`);
  }

  const viewerRole = (session.user as any).role;
  const isOwner = session.user.id === id;

  // All 4 account types can see academy profiles — academies promote themselves
  // No restriction except login check

  const academy = await prisma.user.findUnique({
    where: { id, role: "ACADEMY" },
    include: {
      profile: true,
      _count: {
        select: {
          // Count verified enrolled players
        }
      }
    }
  });

  if (!academy) notFound();

  const profile = academy.profile;

  // Get verified player count
  const verifiedPlayerCount = await prisma.profile.count({
    where: { academyId: id, academyVerified: true }
  });

  // Get coaching staff
  const coachStaff = await (prisma as any).academyCoach.findMany({
    where: { academyId: id, status: "ACCEPTED" },
    include: {
      coach: {
        select: {
          name: true,
          image: true,
          coachProfile: { select: { specialization: true, isVerified: true } }
        }
      }
    },
    take: 6
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Cover */}
      <div className="w-full h-48 bg-gradient-to-r from-[#1A5C38]/80 to-[#FF6B1A]/80 relative overflow-hidden">
        {profile?.coverPhoto && (
          <img src={profile.coverPhoto} className="w-full h-full object-cover" alt="" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
        <BackButton />

        {/* Header */}
        <div className="flex items-end gap-6 mb-8">
          <div className="w-24 h-24 rounded-2xl border-4 border-background bg-card overflow-hidden flex items-center justify-center text-3xl font-bold text-muted-foreground flex-shrink-0">
            {academy.image
              ? <img src={academy.image} className="w-full h-full object-cover" alt="" />
              : <Building2 className="w-10 h-10" />
            }
          </div>
          <div className="flex-1 pb-2">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-2xl font-heading font-bold text-white">
                {profile?.organization || academy.name}
              </h1>
              <VerifiedBadges isVerified={profile?.isVerified} role="ACADEMY" />
            </div>
            {(profile?.city || profile?.state) && (
              <p className="text-muted-foreground text-sm flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {[profile.city, profile.state].filter(Boolean).join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 text-center">
            <p className="text-3xl font-black text-white">{verifiedPlayerCount}</p>
            <p className="text-[#8B949E] text-sm mt-1">Verified Players</p>
          </div>
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 text-center">
            <p className="text-3xl font-black text-white">{coachStaff.length}</p>
            <p className="text-[#8B949E] text-sm mt-1">Coaches</p>
          </div>
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 text-center">
            <p className="text-3xl font-black text-white">
              {profile?.establishedYear || "—"}
            </p>
            <p className="text-[#8B949E] text-sm mt-1">Est. Year</p>
          </div>
        </div>

        {academy.academyRanking !== null && academy.academyRanking !== undefined && (
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5 mb-4">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#FF6B1A]" /> Academy Ranking
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-4xl font-black text-[#FF6B1A]">
                {Math.round(academy.academyRanking)}
                <span className="text-lg text-[#8B949E] font-normal">/100</span>
              </div>
              <div className="flex-1">
                <div className="h-2 bg-[#1E3320] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FF6B1A] rounded-full"
                    style={{ width: `${academy.academyRanking}%` }}
                  />
                </div>
                <p className="text-[#8B949E] text-xs mt-1">
                  Based on player development, coaching quality and outcomes
                </p>
              </div>
            </div>
          </div>
        )}

        {profile?.bio && (
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5 mb-4">
            <h3 className="text-white font-bold mb-2">About</h3>
            <p className="text-[#8B949E] text-sm leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {profile?.facilities && (
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5 mb-4">
            <h3 className="text-white font-bold mb-2">Facilities</h3>
            <p className="text-[#8B949E] text-sm leading-relaxed">{profile.facilities}</p>
          </div>
        )}

        {profile?.bcciAffiliated && (
          <div className="flex items-center gap-2 px-4 py-2 bg-[#22C55E]/10 border border-[#22C55E]/30 rounded-xl mb-4 w-fit">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <p className="text-[#22C55E] text-sm font-medium">BCCI Affiliated</p>
          </div>
        )}

        {coachStaff.length > 0 && (
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5 mb-4">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF6B1A]" /> Coaching Staff
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {coachStaff.map((rel: any) => (
                <div key={rel.id} className="flex items-center gap-2 p-2 bg-[#0D1F0F] rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {rel.coach.image
                      ? <img src={rel.coach.image} className="w-full h-full object-cover" alt="" />
                      : rel.coach.name?.charAt(0)
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-xs font-medium truncate">{rel.coach.name}</p>
                    <p className="text-[#8B949E] text-[10px] truncate">
                      {rel.coach.coachProfile?.specialization || "Coach"}
                      {rel.coach.coachProfile?.isVerified ? " ✓" : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Inquiry button — anyone can enquire */}
        {!isOwner && (
          <div className="flex items-center justify-between mt-6">
            <ReportButton
              reportedUserId={academy.id}
              reportedUserName={profile?.organization || academy.name || "this academy"}
            />
          </div>
        )}
      </div>
    </div>
  );
}