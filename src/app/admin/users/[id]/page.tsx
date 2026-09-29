import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import BackButton from "@/components/ui/BackButton";
import AdminVerifyButton from "./AdminVerifyButton";
import IdProofModal from "@/components/ui/IdProofModal";
import IQScore from "@/components/ui/IQScore";
import { ShieldCheck, Calendar, MapPin, Briefcase, Phone, Mail, CreditCard } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({
  params
}: {
  params: { id: string }
}) {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    redirect("/");
  }

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      coachProfile: true,
      stats: { orderBy: { date: "desc" }, take: 5 },
      _count: {
        select: {
          stats: true,
          clips: true,
        }
      }
    }
  });

  if (!user) notFound();

  const profile = user.profile;
  const coachProfile = user.coachProfile;

  const statusColors: Record<string, string> = {
    ACTIVE: "bg-[#22C55E]/20 text-[#22C55E]",
    PENDING_APPROVAL: "bg-[#FF6B1A]/20 text-[#FF6B1A]",
    PENDING_DETAILS: "bg-yellow-500/20 text-yellow-400",
    PENDING_PAYMENT: "bg-blue-500/20 text-blue-400",
    REJECTED: "bg-red-500/20 text-red-400",
  };

  const roleColors: Record<string, string> = {
    PLAYER: "bg-[#22C55E]/20 text-[#22C55E]",
    SCOUT: "bg-[#378ADD]/20 text-[#378ADD]",
    ACADEMY: "bg-[#F5C842]/20 text-[#F5C842]",
    COACH: "bg-[#FF6B1A]/20 text-[#FF6B1A]",
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <BackButton href="/admin/users" />

      {/* Header */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-white/10 overflow-hidden flex items-center justify-center text-2xl font-bold text-white flex-shrink-0">
          {user.image
            ? <img src={user.image} className="w-full h-full object-cover" alt="" />
            : user.name?.charAt(0)
          }
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <h1 className="text-2xl font-bold text-white">{user.name || "No name"}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${roleColors[user.role || ""] || "bg-white/10 text-white/60"}`}>
              {user.role || "No role"}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[user.accountStatus] || "bg-white/10 text-white/40"}`}>
              {user.accountStatus}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-white/60">
            <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {user.email}</span>
            {user.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {user.phone}</span>}
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Joined {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
        </div>

        {/* IQ Score for players */}
        {user.role === "PLAYER" && user.trovIqScore && (
          <div className="flex-shrink-0">
            <IQScore score={user.trovIqScore} size="md" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Profile Details */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3">
          <h2 className="text-white font-bold">Profile Details</h2>
          {profile?.city && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4 text-white/40" />
              <span className="text-white/60">{profile.city}, {profile.state}</span>
            </div>
          )}
          {user.organization && (
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4 text-white/40" />
              <span className="text-white/60">{user.organization} — {user.jobTitle}</span>
            </div>
          )}
          {user.role === "PLAYER" && profile?.playerRole && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-white/40 text-xs">Role:</span>
              <span className="text-white capitalize">{profile.playerRole.replace("_", " ").toLowerCase()}</span>
            </div>
          )}
          {user.role === "PLAYER" && (
            <div className="flex gap-4 text-sm">
              <div>
                <p className="text-white/40 text-xs">Matches</p>
                <p className="text-white font-bold">{user._count.stats}</p>
              </div>
              <div>
                <p className="text-white/40 text-xs">Clips</p>
                <p className="text-white font-bold">{user._count.clips}</p>
              </div>
              <div>
                <p className="text-white/40 text-xs">Academy Verified</p>
                <p className={profile?.academyVerified ? "text-[#22C55E] font-bold" : "text-white/40"}>
                  {profile?.academyVerified ? "Yes" : "No"}
                </p>
              </div>
            </div>
          )}
          {user.role === "COACH" && coachProfile?.specialization && (
            <div className="text-sm">
              <p className="text-white/40 text-xs">Specialization</p>
              <p className="text-white">{coachProfile.specialization}</p>
            </div>
          )}
        </div>

        {/* Subscription & Verification */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3">
          <h2 className="text-white font-bold">Subscription & Verification</h2>
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-white/40" />
            <span className={`text-sm font-bold ${user.subscriptionTier === "PRO" ? "text-[#FF6B1A]" : "text-white/60"}`}>
              {user.subscriptionTier || "FREE"}
            </span>
            {user.subscriptionTier === "PRO" && user.subscriptionExpiresAt && (
              <span className="text-xs text-white/40">
                expires {new Date(user.subscriptionExpiresAt).toLocaleDateString("en-IN")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-white/40" />
            <span className="text-sm text-white/60">
              Trovr Verified: {" "}
              <span className={profile?.isVerified ? "text-[#22C55E] font-bold" : "text-white/40"}>
                {profile?.isVerified ? "Yes" : "No"}
              </span>
            </span>
          </div>

          {/* ID Proof */}
          {(user.idProofUrl || profile?.idProof || coachProfile?.idProof) && (
            <div className="pt-2">
              <IdProofModal
                url={user.idProofUrl || profile?.idProof || coachProfile?.idProof || ""}
                label="View Verification Document"
              />
            </div>
          )}

          {/* Admin Verify / Unverify Button */}
          <div className="pt-2 border-t border-white/10">
            <p className="text-white/40 text-xs mb-2">
              Only Pro subscribers can receive the Trovr Verified badge.
            </p>
            <AdminVerifyButton
              userId={user.id}
              isVerified={profile?.isVerified || false}
              isPro={user.subscriptionTier === "PRO"}
              role={user.role || ""}
            />
          </div>
        </div>
      </div>

      {/* Recent stats for players */}
      {user.role === "PLAYER" && user.stats.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-white font-bold mb-4">Recent Matches</h2>
          <div className="space-y-2">
            {user.stats.map(stat => (
              <div key={stat.id} className="flex items-center gap-3 text-sm text-white/60">
                <span className="text-white/40 text-xs w-24 flex-shrink-0">
                  {new Date(stat.date).toLocaleDateString("en-IN")}
                </span>
                <span className="text-white flex-1">vs {stat.opponent}</span>
                <span className="text-[#FF6B1A] text-xs">{stat.matchType}</span>
                {stat.runsScored !== null && <span>{stat.runsScored} runs</span>}
                {stat.wickets !== null && <span>{stat.wickets} wkts</span>}
                {stat.scorecardVerified && (
                  <span className="text-[#22C55E] text-xs flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}