import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";
import ApplicationStatusButton from "./ApplicationStatusButton";

export default async function TrialApplicantsPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");
  const { id } = await params;

  const trial = await prisma.trialAnnouncement.findUnique({
    where: { id },
    include: {
      applications: {
        include: {
          player: { include: { profile: true, stats: true } }
        },
        orderBy: { appliedAt: "desc" }
      }
    }
  });

  if (!trial || trial.userId !== session.user.id) notFound();

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">{trial.title}</h1>
        <p className="text-muted-foreground mt-1">{trial.applications.length} applicant{trial.applications.length !== 1 ? "s" : ""}</p>
      </div>

      {trial.applications.length === 0 ? (
        <div className="bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl p-12 text-center">
          <p className="text-white font-semibold">No applications yet</p>
          <p className="text-[#8B949E] text-sm mt-1">Players will appear here once they apply to this trial.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {trial.applications.map(app => {
            const player = app.player;
            const profile = player.profile;
            const stats = player.stats;
            const totalRuns = stats.reduce((s, st) => s + (st.runsScored || 0), 0);
            const totalWickets = stats.reduce((s, st) => s + (st.wickets || 0), 0);

            return (
              <div key={app.id} className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold flex-shrink-0">
                  {player.image ? <img src={player.image} className="w-full h-full object-cover" alt="" /> : player.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/player/${player.id}`} className="font-bold text-white hover:text-[#FF6B1A] transition-colors">{player.name}</Link>
                  <p className="text-[#8B949E] text-xs capitalize">{profile?.playerRole?.replace("_", " ").toLowerCase() || "Player"} · {profile?.state}</p>
                  <div className="flex gap-3 mt-1 text-xs text-[#8B949E]">
                    <span>{stats.length} matches</span>
                    <span>{totalRuns} runs</span>
                    <span>{totalWickets} wickets</span>
                  </div>
                </div>
                <ApplicationStatusButton applicationId={app.id} currentStatus={app.status} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
