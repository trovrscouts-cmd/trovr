import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import { requireActiveAccount } from "@/lib/checkAccountStatus";
import Link from "next/link";
import { getUserSubscription } from "@/lib/subscription";
import { Zap } from "lucide-react";

export default async function CoachAIAnalysisPage() {
  const { session, userId } = await requireActiveAccount();

  const coachProfile = await prisma.coachProfile.findUnique({
    where: { userId: userId }
  });

  if (!coachProfile) redirect("/dashboard/coach/profile");
    const sub = await getUserSubscription(userId);

  const students = await prisma.coachStudent.findMany({
    where: { coachId: coachProfile.id, status: "ACCEPTED" },
    include: {
      player: { include: { profile: true, stats: { orderBy: { date: "desc" }, take: 5 } } }
    }
  });

    return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">AI Coach Analysis</h1>
        <p className="text-muted-foreground mt-1">Select a player to generate AI performance analysis.</p>
      </div>

      {!sub.isPro && (
        <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-2xl p-8 text-center">
          <div className="w-14 h-14 bg-[#FF6B1A]/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-7 h-7 text-[#FF6B1A]" />
          </div>
          <h2 className="text-white font-bold text-xl mb-2">Pro Coach Feature</h2>
          <p className="text-[#8B949E] mb-6 leading-relaxed max-w-md mx-auto">
            AI student analysis is available on the Pro Coach plan. Get Gemini-powered insights on each student's strengths, weaknesses, drill recommendations, and scout readiness.
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-8 py-3 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold rounded-xl transition-colors"
          >
            <Zap className="w-4 h-4" /> Upgrade to Pro Coach
          </Link>
        </div>
      )}

      {sub.isPro && (
        <>
          {students.length === 0 ? (
            <div className="bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl p-12 text-center">
              <p className="text-white font-semibold">No students yet</p>
              <p className="text-[#8B949E] text-sm mt-1">Accept student requests from your dashboard to analyse their performance.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {students.map((s: any) => (
                <Link
                  key={s.id}
                  href={`/dashboard/coach/player/${s.player.id}`}
                  className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 hover:border-[#FF6B1A]/50 transition-colors flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold">
                    {s.player.image ? <img src={s.player.image} className="w-full h-full object-cover" alt="" /> : s.player.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-white">{s.player.name}</p>
                    <p className="text-[#8B949E] text-xs">{s.player.stats.length} matches · {s.player.profile?.playerRole?.replace("_", " ") || "Player"}</p>
                  </div>
                  <span className="ml-auto text-[#FF6B1A] text-sm font-medium">Analyse →</span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
