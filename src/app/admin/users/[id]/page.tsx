import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import BackButton from "@/components/ui/BackButton";
import AdminUserVerifyButton from "./AdminUserVerifyButton";
import IdProofModal from "@/components/ui/IdProofModal";
import IQScore from "@/components/ui/IQScore";
import {
  ShieldCheck, Calendar, MapPin, Briefcase,
  Phone, Mail, CreditCard, BarChart2, Video
} from "lucide-react";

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
      _count: { select: { stats: true, clips: true } }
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

      {/* Header card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row items-start gap-5">
        <div className="w-20 h-20 rounded-full bg-white/10 overflow-hidden flex items-center justify-center text-2xl font-bold text-white flex-shrink-0">
          {user.image
            ? <img src={user.image} className="w-full h-full object-cover" alt="" />
            : user.name?.charAt(0)
          }
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <h1 className="text-2xl font-bold text-white">{user.name || "No name"}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${roleColors[user.role || ""] || "bg-white/10 text-white"}`}>
              {user.role || "No role"}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[user.accountStatus] || "bg-white/10 text-white/40"}`}>
              {user.accountStatus}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-white/60">
            <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {user.email}</span>
            {user.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> +{user.phone}</span>}
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Joined {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
          {user.organization && (
            <p className="text-white/50 text-sm mt-1 flex items-center gap-1">
              <Briefcase className="w-3 h-3" /> {user.organization} — {user.jobTitle}
            </p>
          )}
          {(profile?.city || profile?.state) && (
            <p className="text-white/50 text-sm mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {[profile.city, profile.state].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
        {user.role === "PLAYER" && user.trovIqScore !== null && user.trovIqScore !== undefined && (
          <div className="flex-shrink-0">
            <IQScore
              score={user.trovIqScore}
              isProvisional={user.trovIqIsProvisional}
              size="md"
            />
          </div>
        )}
        {user.role === "COACH" && user.coachRating !== null && user.coachRating !== undefined && (
          <div className="flex-shrink-0 text-center">
            <p className="text-3xl font-black text-[#FF6B1A]">{user.coachRating.toFixed(1)}</p>
            <p className="text-white/40 text-xs">Coach Rating</p>
          </div>
        )}
        {user.role === "ACADEMY" && user.academyRanking !== null && user.academyRanking !== undefined && (
          <div className="flex-shrink-0 text-center">
            <p className="text-3xl font-black text-[#FF6B1A]">{Math.round(user.academyRanking)}</p>
            <p className="text-white/40 text-xs">Academy Score</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Subscription */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3">
          <h2 className="text-white font-bold flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-white/40" /> Subscription
          </h2>
          <div className="flex items-center gap-2">
            <span className={`text-sm font-bold px-2 py-0.5 rounded-full ${
              user.subscriptionTier === "PRO"
                ? "bg-[#FF6B1A]/20 text-[#FF6B1A]"
                : "bg-white/10 text-white/60"
            }`}>
              {user.subscriptionTier || "FREE"}
            </span>
            {user.subscriptionStatus && (
              <span className="text-white/40 text-xs">{user.subscriptionStatus}</span>
            )}
          </div>
          {user.subscriptionTier === "PRO" && user.subscriptionExpiresAt && (
            <p className="text-white/40 text-xs">
              Expires: {new Date(user.subscriptionExpiresAt).toLocaleDateString("en-IN")}
            </p>
          )}
          {user.subscriptionPeriod && (
            <p className="text-white/40 text-xs capitalize">{user.subscriptionPeriod} billing</p>
          )}
        </div>

        {/* Verification */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3">
          <h2 className="text-white font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-white/40" /> Verification
          </h2>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              profile?.isVerified
                ? "bg-[#22C55E]/20 text-[#22C55E]"
                : "bg-white/10 text-white/40"
            }`}>
              {profile?.isVerified ? "✓ Trovr Verified" : "Not Verified"}
            </span>
          </div>
          {(user.idProofUrl || profile?.idProof || coachProfile?.idProof) && (
            <IdProofModal
              url={user.idProofUrl || profile?.idProof || coachProfile?.idProof || ""}
              label="View Verification Document"
            />
          )}
          <div className="pt-2 border-t border-white/10">
            <AdminUserVerifyButton
              userId={user.id}
              isVerified={profile?.isVerified || false}
              isPro={user.subscriptionTier === "PRO"}
              role={user.role || ""}
            />
          </div>
        </div>
      </div>

      {/* Player-specific stats */}
      {user.role === "PLAYER" && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-white font-bold mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-white/40" /> Activity
          </h2>
          <div className="grid grid-cols-3 gap-4 mb-4 text-center">
            <div>
              <p className="text-2xl font-black text-white">{user._count.stats}</p>
              <p className="text-white/40 text-xs">Matches</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">{user._count.clips}</p>
              <p className="text-white/40 text-xs">Clips</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">
                {user.stats.filter(s => s.scorecardVerified).length}
              </p>
              <p className="text-white/40 text-xs">Verified</p>
            </div>
          </div>
          {user.stats.length > 0 && (
            <div className="space-y-2">
              <p className="text-white/40 text-xs uppercase tracking-wider">Recent Matches</p>
              {user.stats.map(stat => (
                <div key={stat.id} className="flex items-center gap-3 text-sm text-white/60 py-1 border-b border-white/5">
                  <span className="text-white/30 text-xs w-20 flex-shrink-0">
                    {new Date(stat.date).toLocaleDateString("en-IN")}
                  </span>
                  <span className="text-white flex-1">vs {stat.opponent}</span>
                  <span className="text-[#FF6B1A] text-xs">{stat.matchType}</span>
                  {stat.runsScored !== null && <span>{stat.runsScored}r</span>}
                  {stat.wickets !== null && <span>{stat.wickets}w</span>}
                  {stat.scorecardVerified && (
                    <ShieldCheck className="w-3 h-3 text-[#22C55E] flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Coach-specific */}
      {user.role === "COACH" && coachProfile?.specialization && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-white font-bold mb-3">Coach Details</h2>
          <p className="text-white/60 text-sm">Specialization: <span className="text-white">{coachProfile.specialization}</span></p>
          {coachProfile.yearsOfExp && (
            <p className="text-white/60 text-sm mt-1">Experience: <span className="text-white">{coachProfile.yearsOfExp} years</span></p>
          )}
        </div>
      )}
    </div>
  );
}