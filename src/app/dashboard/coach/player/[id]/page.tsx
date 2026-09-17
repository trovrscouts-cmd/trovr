import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import CoachAnalysisClient from "./CoachAnalysisClient";
import MatchStatsTable from "@/components/player/MatchStatsTable";
import { getUserSubscription } from "@/lib/subscription";
import Link from "next/link";
import { Zap } from "lucide-react";

export default async function CoachPlayerDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");
  const { id } = await params;

  // Verify this is their coach
  const coachProfile = await prisma.coachProfile.findUnique({ where: { userId: session.user.id } });
  if (!coachProfile) redirect("/dashboard/coach");

  const student = await prisma.coachStudent.findFirst({
    where: { coachId: coachProfile.id, playerId: id }
  });

  if (!student) notFound();

  const player = await prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      stats: { orderBy: { date: "desc" }, take: 20 }
    }
  });

  if (!player) notFound();

  const sub = await getUserSubscription(session.user.id);

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <BackButton />
      
      <div className="flex items-center gap-6 mb-4">
        <div className="w-24 h-24 rounded-full bg-muted overflow-hidden">
          {player.image ? <img src={player.image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl font-bold">{player.name?.charAt(0)}</div>}
        </div>
        <div>
          <h1 className="text-3xl font-heading font-bold text-white">{player.name}</h1>
          <p className="text-muted-foreground">{player.profile?.playerRole?.replace("_", " ") || "Player"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {!sub.isPro ? (
            <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-2xl p-8 text-center">
              <Zap className="w-8 h-8 text-[#FF6B1A] mx-auto mb-3" />
              <p className="text-white font-bold mb-2">Pro Coach Feature</p>
              <p className="text-[#8B949E] text-sm mb-4">
                Viewing student match statistics is a Pro Coach feature.
                Upgrade to see full stats, career history, and generate AI analysis.
              </p>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FF6B1A] text-white font-bold rounded-xl hover:bg-[#FF6B1A]/90"
              >
                <Zap className="w-4 h-4" /> Upgrade to Pro Coach
              </Link>
            </div>
          ) : (
            <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-4">Recent Match Performance</h2>
              {player.stats.length === 0 ? (
                <p className="text-muted-foreground">No matches logged yet.</p>
              ) : (
                <MatchStatsTable stats={player.stats} />
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">AI Coach Analysis</h2>
            <p className="text-sm text-[#8B949E] mb-4">Generate insights based on the last 15 matches using Gemini.</p>
            <CoachAnalysisClient playerId={player.id} />
          </div>
        </div>
      </div>
    </div>
  );
}