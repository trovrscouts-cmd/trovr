import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import StudentRequestButtons from "./StudentRequestButtons";
import AcademyInviteButton from "./AcademyInviteButton";
import ProBanner from "@/components/dashboard/ProBanner";
import FreeBanner from "@/components/dashboard/FreeBanner";
import Image from "next/image";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";
import Link from "next/link";
export const dynamic = "force-dynamic";


export default async function CoachDashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  // FIRST CHECK — before any other query — prevents dashboard flash
  const accountCheck = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { accountStatus: true, role: true }
  });

  if (!accountCheck) redirect("/auth/signin");
  if (accountCheck.accountStatus === "PENDING_DETAILS") redirect("/auth/professional-details");
  if (accountCheck.accountStatus === "PENDING_APPROVAL" || accountCheck.accountStatus === "REJECTED") redirect("/pending-approval");
  if (accountCheck.role !== "COACH") redirect("/dashboard/player");

  // Check account status directly from DB — not from token
  const currentUser = await prisma.user.findUnique({
    where: { id: session.user!.id as string },
    select: { accountStatus: true, role: true }
  });

  if (!currentUser) redirect("/auth/signin");

  if (currentUser.accountStatus === "PENDING_DETAILS") {
    redirect("/auth/professional-details");
  }

  if (currentUser.accountStatus === "PENDING_APPROVAL" || currentUser.accountStatus === "REJECTED") {
    redirect("/pending-approval");
  }

  const coach = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { coachProfile: true }
  });

  if (!coach?.coachProfile) redirect("/dashboard/coach/profile");

  const [studentRelations, pendingRequests, pendingAcademyInvitesRaw] = await Promise.all([
    prisma.coachStudent.findMany({
      where: { coachId: coach.coachProfile.id, status: "ACCEPTED" },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            image: true,
            profile: {
              select: { playerRole: true, state: true, city: true, isVerified: true, academyVerified: true }
            }
          }
        }
      }
    }),
    prisma.coachStudent.findMany({
      where: { coachId: coach.coachProfile.id, status: "PENDING" },
      include: {
        player: { select: { id: true, name: true, image: true } }
      }
    }),
    prisma.academyCoach.findMany({
      where: { coachId: session.user.id, status: "PENDING" }
    })
  ]);

  const sub = await getUserSubscription(session.user.id);
  const isAtStudentLimit = sub.isFree && studentRelations.length >= FREE_LIMITS.coach.maxStudents;

  // Manually fetch academy details since there's no strict Prisma relation
  const pendingAcademyInvites = await Promise.all(
    pendingAcademyInvitesRaw.map(async (invite: any) => {
      const academy = await prisma.user.findUnique({
        where: { id: invite.academyId },
        select: { id: true, name: true, image: true }
      });
      return { ...invite, academy };
    })
  );

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <ProBanner />
      <FreeBanner feature="Upgrade to Pro to accept unlimited students, view their full stats, and unlock AI performance analysis." />
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">Coach Dashboard</h1>
        <p className="text-muted-foreground mt-1">Track your players and their coaching requests.</p>
      </div>

      {!coach.coachProfile.isVerified && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center justify-between">
          <div className="text-yellow-400">
            <p className="font-bold">Complete your coach profile</p>
            <p className="text-sm opacity-80">Add your certifications to get verified.</p>
          </div>
          <a href="/dashboard/coach/profile" className="px-4 py-2 bg-yellow-500 text-black font-bold rounded-lg text-sm">Complete Profile →</a>
        </div>
      )}

      {/* Pending requests */}
      {pendingRequests.length > 0 && (
        <div className="bg-[#152018] border border-[#FF6B1A]/30 rounded-xl p-5">
          <h2 className="text-white font-bold mb-3">Pending Student Requests ({pendingRequests.length})</h2>
          <div className="space-y-2">
            {pendingRequests.map(req => (
              <div key={req.id} className="flex items-center justify-between bg-[#0D1F0F] rounded-lg p-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold text-sm">
                    {req.player.image ? <Image src={req.player.image} width={36} height={36} className="w-full h-full object-cover" alt="" /> : req.player.name?.charAt(0)}
                  </div>
                  <p className="text-white text-sm font-medium">{req.player.name}</p>
                </div>
                <StudentRequestButtons requestId={req.id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {pendingAcademyInvites.length > 0 && (
        <div className="bg-[#152018] border border-blue-500/30 rounded-xl p-5">
          <h2 className="text-white font-bold mb-3">Pending Academy Invitations ({pendingAcademyInvites.length})</h2>
          <div className="space-y-2">
            {pendingAcademyInvites.map((req: any) => (
              <div key={req.id} className="flex items-center justify-between bg-[#0D1F0F] rounded-lg p-3 border border-blue-500/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-900 overflow-hidden flex items-center justify-center text-white font-bold text-sm">
                    {req.academy.image ? <Image src={req.academy.image} width={36} height={36} className="w-full h-full object-cover" alt="" /> : req.academy.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{req.academy.name}</p>
                    <p className="text-xs text-blue-400">Wants you to join their academy roster</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <AcademyInviteButton invitationId={req.id} action="accept" />
                  <AcademyInviteButton invitationId={req.id} action="decline" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Students — names only, NO stats visible */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">My Students ({studentRelations.length})</h2>
        {sub.isFree && (
          <div className={`rounded-xl p-3 flex items-center justify-between border mb-4 ${
            isAtStudentLimit
              ? "bg-red-500/10 border-red-500/30"
              : "bg-[#152018] border-[#1E3320]"
          }`}>
            <div>
              <p className={`text-sm font-bold ${isAtStudentLimit ? "text-red-400" : "text-white"}`}>
                {isAtStudentLimit
                  ? `Student limit reached (${FREE_LIMITS.coach.maxStudents}/${FREE_LIMITS.coach.maxStudents})`
                  : `${studentRelations.length} / ${FREE_LIMITS.coach.maxStudents} students on free plan`}
              </p>
              <p className="text-xs text-[#8B949E] mt-0.5">
                {isAtStudentLimit
                  ? "Upgrade to Pro for unlimited students"
                  : `${FREE_LIMITS.coach.maxStudents - studentRelations.length} slots remaining`}
              </p>
            </div>
            {isAtStudentLimit && (
              <Link href="/pricing" className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg whitespace-nowrap">
                Upgrade →
              </Link>
            )}
          </div>
        )}
        {studentRelations.length === 0 ? (
          <div className="bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl p-12 text-center">
            <p className="text-4xl mb-3">🏏</p>
            <p className="text-white font-semibold">No students yet</p>
            <p className="text-[#8B949E] text-sm mt-1">Players will appear here when they request you as their coach.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {studentRelations.map(rel => {
              const player = rel.player;
              const profile = player.profile;
              return (
                <div key={rel.id} className="bg-[#152018] border border-[#1E3320] rounded-2xl p-4 flex items-center gap-3 hover:border-[#FF6B1A]/50 transition-colors">
                  <div className="w-12 h-12 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold flex-shrink-0">
                    {player.image ? <Image src={player.image} width={48} height={48} className="w-full h-full object-cover" alt="" /> : player.name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{player.name}</p>
                    <p className="text-[#8B949E] text-xs capitalize truncate">{profile?.playerRole?.replace("_", " ").toLowerCase() || "Player"} · {profile?.state}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p className="text-xs text-[#8B949E] mt-3">Note: Detailed match stats are private to the player. Only their name and general role are shown here.</p>
      </div>
    </div>
  );
}