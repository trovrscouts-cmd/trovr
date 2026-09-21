import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";
import { getUserSubscription } from "@/lib/subscription";
import { rankTrialApplicants } from "@/lib/trialIntelligence";
import ApplicationStatusButton from "./ApplicationStatusButton";
import IQScore from "@/components/ui/IQScore";
import { ShieldCheck, Zap } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TrialApplicantsPage({
  params
}: {
  params: { id: string }
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const { id } = await params;

  const trial = await prisma.trialAnnouncement.findUnique({
    where: { id },
  });

  if (!trial || trial.userId !== session.user.id) notFound();

  const sub = await getUserSubscription(session.user.id);

  // Run AI ranking for Pro scouts
  if (sub.isPro) {
    await rankTrialApplicants(id, session.user.id);
  }

  const applications = await prisma.trialApplication.findMany({
    where: { trialId: id },
    include: {
      player: {
        include: {
          profile: true,
          stats: { select: { scorecardVerified: true, runsScored: true, wickets: true } }
        }
      }
    },
    orderBy: sub.isPro
      ? { matchScore: "desc" }
      : { appliedAt: "desc" }
  });

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <BackButton href="/dashboard/scout/trials" />

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white">{trial.title}</h1>
          <p className="text-[#8B949E] mt-1">
            {applications.length} applicant{applications.length !== 1 ? "s" : ""}
          </p>
        </div>
        {sub.isPro && applications.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#22C55E]/10 border border-[#22C55E]/30 rounded-lg">
            <Zap className="w-3.5 h-3.5 text-[#22C55E]" />
            <p className="text-[#22C55E] text-xs font-medium">AI ranked by fit score</p>
          </div>
        )}
      </div>

      {!sub.isPro && (
        <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[#FF6B1A] font-bold text-sm">Pro Scout Feature</p>
            <p className="text-[#8B949E] text-xs mt-0.5">
              Upgrade to Pro to get AI-ranked applicants with match scores
            </p>
          </div>
          <Link href="/pricing" className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg">
            Upgrade →
          </Link>
        </div>
      )}

      {applications.length === 0 ? (
        <div className="bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl p-12 text-center">
          <p className="text-white font-semibold">No applications yet</p>
          <p className="text-[#8B949E] text-sm mt-1">
            Players will appear here once they apply.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app, index) => {
            const player = app.player;
            const profile = player.profile;
            const totalRuns = player.stats.reduce((s: number, st: any) => s + (st.runsScored || 0), 0);
            const totalWickets = player.stats.reduce((s: number, st: any) => s + (st.wickets || 0), 0);
            const verifiedCount = player.stats.filter((s: any) => s.scorecardVerified).length;

            return (
              <div
                key={app.id}
                className={`bg-[#152018] border rounded-2xl p-5 flex items-center gap-4 ${
                  sub.isPro && index === 0
                    ? "border-[#22C55E]/40 bg-[#22C55E]/5"
                    : "border-[#1E3320]"
                }`}
              >
                {/* Rank */}
                {sub.isPro && (
                  <div className="w-8 text-center flex-shrink-0">
                    <span className="text-[#8B949E] font-mono text-sm">#{app.rankPosition || index + 1}</span>
                  </div>
                )}

                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold flex-shrink-0">
                  {player.image ? (
                    <img src={player.image} className="w-full h-full object-cover" alt="" />
                  ) : (
                    player.name?.charAt(0)
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/player/${player.id}`}
                      className="font-bold text-white hover:text-[#FF6B1A] transition-colors"
                    >
                      {player.name}
                    </Link>
                    {player.trovIqScore && (
                      <IQScore score={player.trovIqScore} size="xs" />
                    )}
                    {profile?.academyVerified && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-[#F5C842]/20 text-[#F5C842] rounded-full font-bold">🏫 Academy</span>
                    )}
                  </div>
                  <p className="text-[#8B949E] text-xs capitalize mt-0.5">
                    {profile?.playerRole?.replace("_", " ").toLowerCase() || "Player"}
                    {profile?.state ? ` · ${profile.state}` : ""}
                  </p>
                  <div className="flex gap-3 mt-1 text-xs text-[#8B949E]">
                    <span>{player.stats.length} matches</span>
                    <span>{totalRuns} runs</span>
                    <span>{totalWickets} wkts</span>
                    {verifiedCount > 0 && (
                      <span className="flex items-center gap-0.5 text-[#22C55E]">
                        <ShieldCheck className="w-3 h-3" />
                        {verifiedCount} verified
                      </span>
                    )}
                  </div>
                </div>

                {/* Match Score (Pro only) */}
                {sub.isPro && app.matchScore !== null && app.matchScore !== undefined && (
                  <div className="text-center flex-shrink-0">
                    <p className={`text-xl font-black ${
                      app.matchScore >= 70
                        ? "text-[#22C55E]"
                        : app.matchScore >= 50
                        ? "text-[#FF6B1A]"
                        : "text-[#8B949E]"
                    }`}>
                      {Math.round(app.matchScore)}%
                    </p>
                    <p className="text-[10px] text-[#8B949E]">Match</p>
                  </div>
                )}

                {/* Status */}
                <ApplicationStatusButton
                  applicationId={app.id}
                  currentStatus={app.status}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}