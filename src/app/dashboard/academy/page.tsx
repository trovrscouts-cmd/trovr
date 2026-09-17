import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, Users, Target, Activity } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import ProBanner from "@/components/dashboard/ProBanner";
import FreeBanner from "@/components/dashboard/FreeBanner";
export const revalidate = 60;

export default async function AcademyDashboard() {
  const session = await auth();
  
  if (!session || !session.user || !session.user.id) {
    redirect("/auth/signin");
  }

  const academyId = session.user.id;

  // Check payment status — academies must be subscribed
  const academyUser = await prisma.user.findUnique({
    where: { id: academyId },
    select: { accountStatus: true }
  });

  if (academyUser?.accountStatus === "PENDING_PAYMENT") {
    redirect("/auth/academy-subscribe");
  }

  // Fetch academy profile
  const academy = await prisma.user.findUnique({
    where: { id: academyId },
    include: {
      profile: true,
      academyRosters: true,
      trialAnnouncements: {
        include: { _count: { select: { applications: true } } }
      }
    }
  });

  if (!academy) {
    redirect("/auth/setup");
  }

  const isVerified = academy.profile?.verificationStatus === "APPROVED";
  const rosterCount = academy.academyRosters.filter(r => r.status === "ACCEPTED").length;
  const activeTrialsCount = academy.trialAnnouncements.length;
  const totalApplications = academy.trialAnnouncements.reduce((sum, t) => sum + t._count.applications, 0);

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <ProBanner />
      <FreeBanner feature="Upgrade to post unlimited trials, add unlimited coaches, and view detailed player analytics" />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Academy Dashboard</h1>
        <p className="text-muted-foreground">Manage your operations, roster, and trials.</p>
      </div>

      {!isVerified && (
        <Card className="border-accent bg-accent/10">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-accent">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <div>
                <p className="font-bold">Verification Pending</p>
                <p className="text-sm opacity-90">Please complete your profile and upload ID proof to access all features.</p>
              </div>
            </div>
            <Link href="/dashboard/academy/profile">
              <Button className="bg-accent text-accent-foreground hover:bg-accent/90">Complete Profile</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/dashboard/academy/roster" className="block">
          <Card className="bg-card border border-border group hover:border-accent transition-colors h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-white">Active Roster</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Users className="w-8 h-8 text-accent mb-2" />
                <div className="text-2xl font-bold text-white">{rosterCount}</div>
              </div>
              <p className="text-sm text-muted-foreground">Players officially enlisted.</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/academy/trials" className="block">
          <Card className="bg-card border border-border group hover:border-secondary transition-colors h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-white">Active Trials</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Target className="w-8 h-8 text-secondary mb-2" />
                <div className="text-2xl font-bold text-white">{activeTrialsCount}</div>
              </div>
              <p className="text-sm text-muted-foreground">Trials currently running.</p>
            </CardContent>
          </Card>
        </Link>

        <Card className="bg-card border border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-white">Trial Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Activity className="w-8 h-8 text-primary mb-2" />
              <div className="text-2xl font-bold text-white">{totalApplications}</div>
            </div>
            <p className="text-sm text-muted-foreground">Total applications received.</p>
          </CardContent>
        </Card>

        <Card className="bg-card border border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-white">Profile Views</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Users className="w-8 h-8 text-muted-foreground mb-2" />
              <div className="text-2xl font-bold text-white">{academy.profile?.views || 0}</div>
            </div>
            <p className="text-sm text-muted-foreground">Views on your public profile.</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Analytics Chart Placeholder */}
      <Card className="bg-card border border-border">
        <CardHeader>
          <CardTitle className="text-white">Growth Analytics</CardTitle>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center border-t border-border/50">
          <p className="text-muted-foreground">Detailed activity charts will appear here as you gather more data.</p>
        </CardContent>
      </Card>
    </div>
  );
}