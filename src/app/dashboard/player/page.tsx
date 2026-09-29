import { Eye, Bookmark, Activity, Sparkles, TrendingUp, Calendar, Trophy, Video, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import AiInsightCard from "@/components/player/AiInsightCard";
import BoostButton from "@/components/player/BoostButton";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ProBanner from "@/components/dashboard/ProBanner";
import FreeBanner from "@/components/dashboard/FreeBanner";
import { calculatePlayerIQ } from "@/lib/iqScore";
import IQScore from "@/components/ui/IQScore";
import { getUserSubscription } from "@/lib/subscription";
export const revalidate = 60;

export default async function PlayerDashboard() {
  const session = await auth();
  
  if (!session || !session.user || !session.user.id) {
    redirect("/auth/signin");
  }

  // Fetch actual stats from DB and shortlist count in parallel
  const [userWithRelations, shortlistCount, iqData, sub] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: true,
        clips: { orderBy: { createdAt: 'desc' }, take: 3 },
        stats: { orderBy: { date: 'desc' } },
        achievements: true,
        notifications: { orderBy: { createdAt: 'desc' }, take: 5 }
      }
    }),
    prisma.scoutShortlist.count({
      where: { playerId: session.user.id }
    }),
    calculatePlayerIQ(session.user.id),
    getUserSubscription(session.user.id),
  ]);

  if (!userWithRelations) return null;

  const { profile, clips, stats, achievements, notifications } = userWithRelations;

  // Profile Strength Calculation
  let profileStrength = 0;
  const missingItems = [];
  
  if (profile?.coverPhoto) profileStrength += 10;
  else missingItems.push("Add a cover photo (+10%)");

  if (userWithRelations.image) profileStrength += 20; // photo
  else missingItems.push("Add a profile photo (+20%)");

  if (profile?.bio) profileStrength += 15;
  else missingItems.push("Add a bio (+15%)");

  if (clips.length > 0) profileStrength += 20;
  else missingItems.push("Upload your first clip (+20%)");

  if (stats.length >= 3) profileStrength += 20;
  else missingItems.push("Log at least 3 matches (+20%)");

  if (achievements.length > 0) profileStrength += 15;
  else missingItems.push("Add an achievement (+15%)");

  // Cap at 100
  profileStrength = Math.min(profileStrength, 100);

  const totalMatches = stats.length;
  const totalWickets = stats.reduce((sum, stat) => sum + (stat.wickets || 0), 0);
  const totalRunsConceded = stats.reduce((sum, stat) => sum + (stat.runsConceded || 0), 0);
  const totalOvers = stats.reduce((sum, stat) => sum + (stat.oversBowled || 0), 0);
  const economy = totalOvers > 0 ? (totalRunsConceded / totalOvers).toFixed(1) : "0.0";

  let bestFigStr = "0/0";
  let maxWickets = -1;
  let minRuns = 999;
  
  stats.forEach(stat => {
    if (stat.wickets !== null && stat.runsConceded !== null) {
      if (stat.wickets > maxWickets || (stat.wickets === maxWickets && stat.runsConceded < minRuns)) {
        maxWickets = stat.wickets;
        minRuns = stat.runsConceded;
        bestFigStr = `${maxWickets}/${minRuns}`;
      }
    }
  });

  if (maxWickets === -1) bestFigStr = "-";

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <ProBanner />
      <FreeBanner feature="Upgrade to Pro to unlock unlimited stats, clips, trials, AI reports, and see who views your profile." />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Welcome back, {session.user.name || "Player"}!</h1>
        <p className="text-muted-foreground">Here's what's happening with your profile today.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profile Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profile?.views || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shortlisted By</CardTitle>
            <Bookmark className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shortlistCount} Scout{shortlistCount !== 1 ? "s" : ""}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile Strength</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profileStrength}%</div>
            <div className="w-full h-2 bg-muted rounded-full mt-2 overflow-hidden border border-border">
              <div className="h-full bg-accent" style={{ width: `${profileStrength}%` }}></div>
            </div>
          </CardContent>
        </Card>

        <Link href="/dashboard/player/trials" className="group">
          <Card className="bg-[#1A2E1C] border-t-2 border-t-accent border-l-border border-r-border border-b-border h-full transition-transform group-hover:scale-[1.02]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Upcoming Trials</CardTitle>
              <Calendar className="h-4 w-4 text-white" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">Open Trials</div>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1">
                Find trials in your dashboard <Sparkles className="w-3 h-3" />
              </p>
            </CardContent>
          </Card>
        </Link>

        <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4">
          <p className="text-xs text-[#8B949E] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-[#FF6B1A]" /> Trovr IQ Score
          </p>
          <IQScore
            score={userWithRelations.trovIqScore ?? iqData.composite}
            size="lg"
            isProvisional={iqData.isProvisional}
            showBreakdown={true}
            breakdown={{
              battingRating: iqData.battingRating,
              bowlingRating: iqData.bowlingRating,
              fieldingRating: iqData.fieldingRating,
              consistencyIndex: iqData.consistencyIndex,
              trend: iqData.trend,
              verifiedCount: iqData.verifiedCount,
              matchCount: iqData.matchCount,
            }}
            isPro={sub.isPro}
          />
          {stats.length < 3 && (
            <p className="text-[#8B949E] text-xs mt-3">Log at least 3 matches to start building your IQ score.</p>
          )}
        </div>
      </div>

      {/* Profile Strength Checklist (if < 100) */}
      {missingItems.length > 0 && (
        <Card className="border-dashed border-accent/50 bg-accent/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-white">Complete your profile</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {missingItems.map((item, idx) => (
                <li key={idx} className="text-sm flex items-center gap-2 text-muted-foreground hover:text-accent cursor-pointer transition-colors">
                  <div className="w-2 h-2 rounded-full border border-accent"></div>
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: AI Insight & Activity */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* AI Insight Card */}
          <AiInsightCard hasEnoughStats={stats.length >= 3} />

          {/* Activity Feed */}
          <Card>
            <CardHeader>
              <CardTitle className="text-white">Recent Activity</CardTitle>
              <CardDescription>Your latest interactions and updates.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                
                {notifications.map(notif => (
                  <div key={notif.id} className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground">{notif.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">Recently</p>
                    </div>
                  </div>
                ))}

                {notifications.length === 0 && (
                  <p className="text-muted-foreground text-sm">No recent activity. Head to Stats or Clips to add some!</p>
                )}

              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Mini Stats & Action items */}
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-white">Career Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Matches</span>
                <span className="font-semibold text-foreground">{totalMatches}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Wickets</span>
                <span className="font-semibold text-foreground">{totalWickets}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Best Fig</span>
                <span className="font-semibold text-foreground">{bestFigStr}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Economy</span>
                <span className="font-semibold text-foreground">{economy}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/50 border-dashed">
            <CardContent className="p-6 text-center">
              <h3 className="font-semibold mb-2 text-white">Want to stand out?</h3>
              <p className="text-sm text-muted-foreground mb-4">Boost your profile to appear at the top of scout searches for 7 days.</p>
              <BoostButton />
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}