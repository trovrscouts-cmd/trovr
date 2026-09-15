import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import StatsViewClient from "./StatsViewClient";
import BackButton from "@/components/ui/BackButton";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";
import Link from "next/link";
import { Zap } from "lucide-react";

export default async function StatsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      stats: { orderBy: { date: 'desc' } }
    }
  });
  

  if (!user) return null;

  const stats = user.stats;
  const sub = await getUserSubscription(session.user.id);
  const statCount = stats.length;
  const isAtLimit = sub.isFree && statCount >= FREE_LIMITS.player.maxStatEntries;
  const isNearLimit = sub.isFree && statCount >= FREE_LIMITS.player.maxStatEntries - 2;

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto pb-10">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">My Stats</h1>
        <p className="text-muted-foreground">Upload and verify your match performances.</p>
      </div>

      {sub.isFree && (
        <div className={`rounded-xl p-3 flex items-center justify-between border ${
          isAtLimit
            ? "bg-red-500/10 border-red-500/30"
            : isNearLimit
            ? "bg-[#FF6B1A]/10 border-[#FF6B1A]/30"
            : "bg-[#152018] border-[#1E3320]"
        }`}>
          <div>
            <p className={`text-sm font-bold ${isAtLimit ? "text-red-400" : isNearLimit ? "text-[#FF6B1A]" : "text-white"}`}>
              {isAtLimit
                ? "Match limit reached"
                : `${statCount} / ${FREE_LIMITS.player.maxStatEntries} matches used`}
            </p>
            <p className="text-xs text-[#8B949E] mt-0.5">
              {isAtLimit
                ? "Upgrade to Pro to log unlimited matches"
                : `${FREE_LIMITS.player.maxStatEntries - statCount} remaining on free plan`}
            </p>
          </div>
          {(isAtLimit || isNearLimit) && (
            <Link
              href="/pricing"
              className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg hover:bg-[#FF6B1A]/90 whitespace-nowrap"
            >
              Upgrade →
            </Link>
          )}
        </div>
      )}

      <StatsViewClient stats={stats} playerName={user.name || "Player"} />
    </div>
  );
}