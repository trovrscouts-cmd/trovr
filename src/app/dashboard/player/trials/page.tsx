import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import TrialApplyButton from "./TrialApplyButton";
import BackButton from "@/components/ui/BackButton";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";
import Link from "next/link";

export default async function PlayerTrialsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } });

  const trials = await prisma.trialAnnouncement.findMany({
    where: { status: "APPROVED" },
    include: {
      user: { include: { profile: true } },
      _count: { select: { applications: true } },
      applications: { where: { playerId: session.user.id } },
    },
    orderBy: { date: "asc" },
  });

    const sub = await getUserSubscription(session.user.id);

  const thisMonthStart = new Date();
  thisMonthStart.setDate(1);
  thisMonthStart.setHours(0, 0, 0, 0);

  const monthlyApplicationCount = sub.isFree ? await prisma.trialApplication.count({
    where: {
      playerId: session.user.id,
      appliedAt: { gte: thisMonthStart }
    }
  }) : 0;

  const isAtTrialLimit = sub.isFree && monthlyApplicationCount >= FREE_LIMITS.player.maxTrialApplicationsPerMonth;

  return (
    
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">Open Trials</h1>
        <p className="text-[#8B949E] mt-1">Trials posted by scouts and academies on Trovr.</p>
      </div>

      {sub.isFree && (
        <div className={`rounded-xl p-3 flex items-center justify-between border ${
          isAtTrialLimit ? "bg-red-500/10 border-red-500/30" : "bg-[#152018] border-[#1E3320]"
        }`}>
          <div>
            <p className={`text-sm font-bold ${isAtTrialLimit ? "text-red-400" : "text-white"}`}>
              {isAtTrialLimit
                ? "Trial application limit reached for this month"
                : `${monthlyApplicationCount} / ${FREE_LIMITS.player.maxTrialApplicationsPerMonth} applications used this month`}
            </p>
            <p className="text-xs text-[#8B949E] mt-0.5">
              {isAtTrialLimit ? "Upgrade to Pro for unlimited applications" : "Resets on the 1st of each month"}
            </p>
          </div>
          {isAtTrialLimit && (
            <Link href="/pricing" className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg">
              Upgrade →
            </Link>
          )}
        </div>
      )}

      {trials.length === 0 ? (
        <div className="bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl p-12 text-center">
          <p className="text-4xl mb-3">🎯</p>
          <p className="text-white font-semibold">No open trials right now</p>
          <p className="text-[#8B949E] text-sm mt-1">Check back soon — scouts post new trials regularly.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {trials.map(trial => {
            const hasApplied = trial.applications.length > 0;
            const applicationStatus = trial.applications[0]?.status;
            const isPast = new Date(trial.deadline) < new Date();
            
            return (
              <div key={trial.id} className={`bg-[#152018] border rounded-2xl p-5 ${isPast ? "opacity-60 border-[#1E3320]" : "border-[#1E3320] hover:border-[#FF6B1A]/50"} transition-colors`}>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-white text-lg">{trial.title}</h3>
                      {isPast && <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-medium">Deadline passed</span>}
                    </div>
                    <p className="text-sm text-[#8B949E]">
                      Posted by {trial.user.profile?.organization || trial.user.name}
                    </p>
                  </div>
                  <div className="text-center bg-[#0D1F0F] rounded-xl px-4 py-2 flex-shrink-0">
                    <p className="text-xl font-bold text-[#FF6B1A]">{trial._count.applications}</p>
                    <p className="text-[10px] text-[#8B949E]">applicants</p>
                  </div>
                </div>
                
                <p className="text-sm text-[#C8D5C9] mb-4 leading-relaxed">{trial.description}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  <div className="bg-[#0D1F0F] rounded-lg p-2.5">
                    <p className="text-[10px] text-[#8B949E] mb-1">📅 Trial Date</p>
                    <p className="text-sm font-medium text-white">{new Date(trial.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                  <div className="bg-[#0D1F0F] rounded-lg p-2.5">
                    <p className="text-[10px] text-[#8B949E] mb-1">📍 Location</p>
                    <p className="text-sm font-medium text-white truncate">{trial.location}</p>
                  </div>
                  <div className="bg-[#0D1F0F] rounded-lg p-2.5">
                    <p className="text-[10px] text-[#8B949E] mb-1">✅ Eligibility</p>
                    <p className="text-sm font-medium text-white truncate">{trial.eligibility}</p>
                  </div>
                  <div className="bg-[#0D1F0F] rounded-lg p-2.5">
                    <p className="text-[10px] text-[#8B949E] mb-1">⏰ Deadline</p>
                    <p className="text-sm font-medium text-white">{new Date(trial.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                  </div>
                </div>
                
                <TrialApplyButton
  trialId={trial.id}
  hasApplied={hasApplied}
  applicationStatus={applicationStatus}
  isPast={isPast}
  applyLink={trial.applyLink || undefined}
  isLimitReached={isAtTrialLimit}
/>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}