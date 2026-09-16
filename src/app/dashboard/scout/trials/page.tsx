import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, MapPin, Calendar, ExternalLink } from "lucide-react";
import TrialForm from "./TrialForm";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";
import { requireActiveAccount } from "@/lib/checkAccountStatus";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";

export default async function ScoutTrialsPage() {
  const { session, userId } = await requireActiveAccount();
  
  const trials = await prisma.trialAnnouncement.findMany({
    where: { userId },
    include: {
      _count: {
        select: { applications: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
    const sub = await getUserSubscription(userId);

  const thisMonthStart = new Date();
  thisMonthStart.setDate(1);
  thisMonthStart.setHours(0, 0, 0, 0);

  const monthlyTrialCount = sub.isFree ? await prisma.trialAnnouncement.count({
    where: {
      userId,
      createdAt: { gte: thisMonthStart }
    }
  }) : 0;

  const isAtTrialPostLimit = sub.isFree && monthlyTrialCount >= FREE_LIMITS.scout.maxTrialPostsPerMonth;

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Active Trials</h1>
        <p className="text-muted-foreground">Manage and host your talent identification programs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
                    <TrialForm isAtLimit={isAtTrialPostLimit} limitMessage={`Free plan: ${monthlyTrialCount}/${FREE_LIMITS.scout.maxTrialPostsPerMonth} trial posts used this month`} />
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-white mb-2">Your Posted Trials</h2>
          
          {trials.map(trial => (
            <Card key={trial.id} className="border-border bg-card hover:border-accent/50 transition-colors">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-white mb-1">{trial.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 max-w-xl">{trial.description}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center px-4 py-2 bg-accent/10 rounded-lg text-accent">
                    <span className="text-2xl font-bold leading-none">{trial._count.applications}</span>
                    <span className="text-xs font-semibold uppercase">Applicants</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> Trial Date</p>
                    <p className="font-semibold text-white text-sm">{new Date(trial.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><MapPin className="w-3 h-3"/> Location</p>
                    <p className="font-semibold text-white text-sm truncate" title={trial.location}>{trial.location}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Users className="w-3 h-3"/> Eligibility</p>
                    <p className="font-semibold text-white text-sm truncate" title={trial.eligibility}>{trial.eligibility}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Status</p>
                    <div className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-success/20 text-success">
                      {trial.status}
                    </div>
                  </div>
                </div>

                {trial.applyLink && (
                  <div className="mt-4 text-sm text-accent flex items-center gap-1">
                     <ExternalLink className="w-4 h-4" /> External Application Link Provided
                  </div>
                )}
                <Link href={`/dashboard/scout/trials/${trial.id}/applicants`} className="mt-4 inline-flex items-center gap-1 text-sm text-[#FF6B1A] font-medium hover:underline">
                  View Applicants →
                </Link>
              </CardContent>
            </Card>
          ))}

          {trials.length === 0 && (
            <Card className="border-dashed bg-muted/20">
              <CardContent className="p-12 text-center text-muted-foreground flex flex-col items-center">
                <Shield className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-lg">No active trials found.</p>
                <p className="text-sm mt-1">Use the form to post a new talent identification program.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
