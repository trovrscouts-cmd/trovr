import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import { getUserSubscription } from "@/lib/subscription";
import IQScore from "@/components/ui/IQScore";
import { calculatePlayerIQ } from "@/lib/iqScore";
import VerifiedMatchBadge from "@/components/ui/VerifiedMatchBadge";
import EndorseForm from "./EndorseForm";
import { Zap, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { getMatchLevelLabel, getMatchLevelColor } from "@/lib/matchLevels";

export const dynamic = "force-dynamic";

export default async function CoachPlayerDetailPage({
  params
}: {
  params: { id: string }
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const { id: playerId } = await params;

  // Verify this is actually the coach's student
  const coachProfile = await prisma.coachProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!coachProfile) redirect("/dashboard/coach/profile");

  const isStudent = await prisma.coachStudent.findFirst({
    where: { coachId: coachProfile.id, playerId, status: "ACCEPTED" }
  });

  if (!isStudent) notFound();

  const sub = await getUserSubscription(session.user.id);

  // Fetch player data — stats only for Pro coaches
  const player = await prisma.user.findUnique({
    where: { id: playerId },
    include: {
      profile: true,
      stats: sub.isPro
        ? { orderBy: { date: "desc" }, take: 20 }
        : false,
    }
  });

  if (!player) notFound();

  // Existing endorsement
  const existingEndorsement = await prisma.coachEndorsement.findUnique({
    where: { coachId_playerId: { coachId: session.user.id, playerId } }
  });

  // IQ breakdown for Pro coaches
  const iqData = sub.isPro ? await calculatePlayerIQ(playerId) : null;

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <BackButton href="/dashboard/coach" />

      {/* Player header */}
      <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {player.image ? (
            <img src={player.image} className="w-full h-full object-cover" alt="" />
          ) : (
            player.name?.charAt(0)
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-heading font-bold text-white">{player.name}</h1>
          <p className="text-[#8B949E] capitalize">
            {player.profile?.playerRole?.replace("_", " ").toLowerCase() || "Player"}
            {player.profile?.state ? ` · ${player.profile.state}` : ""}
          </p>
          {player.trovIqScore && (
            <div className="mt-2">
              <IQScore
                score={player.trovIqScore}
                size="sm"
                showBreakdown={sub.isPro}
                breakdown={iqData}
                isPro={sub.isPro}
              />
            </div>
          )}
        </div>
        <Link
          href={`/player/${playerId}`}
          className="flex items-center gap-1.5 text-xs text-[#FF6B1A] hover:underline"
          target="_blank"
        >
          <LinkIcon className="w-3 h-3" /> Public profile
        </Link>
      </div>

      {/* Endorsement */}
      <EndorseForm
        playerId={playerId}
        playerName={player.name || "this player"}
        existingEndorsement={existingEndorsement?.content}
        isPro={sub.isPro}
      />

      {/* Stats — Pro only */}
      {!sub.isPro ? (
        <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-2xl p-8 text-center">
          <Zap className="w-8 h-8 text-[#FF6B1A] mx-auto mb-3" />
          <p className="text-white font-bold mb-2">Pro Coach Feature</p>
          <p className="text-[#8B949E] text-sm mb-4">
            Upgrade to see your student's full match statistics, career history, and generate AI analysis.
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FF6B1A] text-white font-bold rounded-xl hover:bg-[#FF6B1A]/90"
          >
            <Zap className="w-4 h-4" /> Upgrade to Pro Coach
          </Link>
        </div>
      ) : (
        <div className="bg-[#152018] border border-[#1E3320] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#1E3320]">
            <h2 className="text-white font-bold text-lg">
              Match History ({(player as any).stats?.length || 0} matches)
            </h2>
          </div>

          {(player as any).stats?.length === 0 ? (
            <div className="p-8 text-center text-[#8B949E]">
              <p>No matches logged yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-[#8B949E] text-xs uppercase border-b border-[#1E3320]">
                  <tr>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Opponent</th>
                    <th className="px-4 py-3 text-left">Format</th>
                    <th className="px-4 py-3 text-left">Level</th>
                    <th className="px-4 py-3 text-left">Runs</th>
                    <th className="px-4 py-3 text-left">Wickets</th>
                    <th className="px-4 py-3 text-left">Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {(player as any).stats?.map((stat: any) => (
                    <tr key={stat.id} className="border-b border-[#1E3320]/50 hover:bg-[#1E3320]/30">
                      <td className="px-4 py-3 text-[#8B949E] text-xs">
                        {new Date(stat.date).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-white font-medium">{stat.opponent}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 bg-[#FF6B1A]/10 text-[#FF6B1A] text-xs rounded-full">
                          {stat.matchType === "ONE_DAY" ? "ODI" : stat.matchType === "MULTI_DAY" ? "Multi-Day" : "T20"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${getMatchLevelColor(stat.matchLevel || "CLUB")}`}>
                          {getMatchLevelLabel(stat.matchLevel || "CLUB")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white font-bold">{stat.runsScored ?? "-"}</td>
                      <td className="px-4 py-3 text-white font-bold">{stat.wickets ?? "-"}</td>
                      <td className="px-4 py-3">
                        <VerifiedMatchBadge verified={stat.scorecardVerified} size="xs" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}