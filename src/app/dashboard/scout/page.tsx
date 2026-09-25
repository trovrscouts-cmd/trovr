import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Search, Bookmark, Target, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import ProBanner from "@/components/dashboard/ProBanner";
import Image from "next/image";
import FreeBanner from "@/components/dashboard/FreeBanner";
import { getUserSubscription } from "@/lib/subscription";

export const dynamic = "force-dynamic";

export default async function ScoutDashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  // FIRST CHECK — before any other query — prevents dashboard flash
  const accountCheck = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { accountStatus: true, role: true }
  });

  if (!accountCheck) redirect("/auth/signin");
  if (accountCheck.accountStatus === "PENDING_DETAILS") redirect("/auth/professional-details");
  if (accountCheck.accountStatus === "PENDING_APPROVAL" || accountCheck.accountStatus === "REJECTED") redirect("/pending-approval");
  if (accountCheck.role !== "SCOUT") redirect("/dashboard/player");

  // Check account status directly from DB — not from token
  const currentUser = await prisma.user.findUnique({
    where: { id: session.user!.id as string },
    select: { accountStatus: true, role: true }
  });

  if (!currentUser) redirect("/auth/signin");

  if (currentUser.accountStatus === "PENDING_DETAILS") {
    redirect("/auth/professional-details");
  }

  if (currentUser.accountStatus === "PENDING_APPROVAL" || currentUser.accountStatus === "REJECTED") {
    redirect("/pending-approval");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true }
  });

  if (!user || user.role !== "SCOUT") {
    redirect("/dashboard");
  }

  const sub = await getUserSubscription(user.id);

    // Get all counts in parallel
  const [shortlistCount, activeTrialsCount, recentNotesCount, newPlayers] = await Promise.all([
    prisma.scoutShortlist.count({
      where: { scoutId: user.id }
    }),
    prisma.trialAnnouncement.count({
      where: { userId: user.id, deadline: { gte: new Date() } }
    }),
    prisma.scoutNote.count({
      where: { scoutId: user.id, createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }
    }),
    prisma.user.findMany({
      where: { role: "PLAYER" },
      include: {
        profile: true,
        stats: true,
      },
      orderBy: { createdAt: "desc" },
      take: 4,
    })
  ]);
  

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <ProBanner />
      <FreeBanner feature="Upgrade to Pro for unlimited shortlisting, advanced filters, unlimited AI assistant, and the ability to message players first." />

      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Welcome, {user.name}!</h1>
        <p className="text-muted-foreground">Here's your scouting overview for today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Shortlist</CardTitle>
            <Bookmark className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{shortlistCount}</div>
            <p className="text-xs text-muted-foreground mt-1 text-accent flex items-center gap-1">
              View your saved players
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Trials</CardTitle>
            <Target className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{activeTrialsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Ongoing recruitments</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Notes</CardTitle>
            <CheckCircle className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{recentNotesCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Added in last 7 days</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Searches</CardTitle>
            <Search className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">Active</div>
            <p className="text-xs text-muted-foreground mt-1">Gemini AI Assistant ready</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row justify-between items-center pb-2 border-b border-border">
              <div>
                <CardTitle className="text-white">New Prospects Feed</CardTitle>
                <CardDescription>Recently joined players you might be interested in.</CardDescription>
              </div>
              <Link href="/dashboard/scout/discover">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {newPlayers.map(player => (
                  <div key={player.id} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50 hover:bg-muted/5 transition-colors">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-bold text-lg text-muted-foreground overflow-hidden flex-shrink-0">
                                                {player.image ? <Image src={player.image} alt={player.name || "Player"} width={48} height={48} className="w-full h-full object-cover" /> : player.name?.charAt(0) || "P"}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{player.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs border-accent/30 text-accent/80 capitalize bg-accent/5">
                            {player.profile?.playerRole?.replace("_", " ").toLowerCase() || "Player"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{player.profile?.city || "Unknown Location"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                      <Link href={`/player/${player.id}`} className="flex-1 sm:flex-none">
                        <Button variant="secondary" size="sm" className="w-full">View Profile</Button>
                      </Link>
                      <Button size="sm" className="flex-1 sm:flex-none">Save</Button>
                    </div>
                  </div>
                ))}
                
                {newPlayers.length === 0 && (
                  <div className="text-center p-8 text-muted-foreground">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No new players recently.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-accent/5 border-accent/30">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4 text-accent border border-accent/20">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-white mb-2 text-lg">Post a Trial</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Looking for specific talent? Announce a trial and let players apply directly to you.
              </p>
              <Link href="/dashboard/scout/trials" className="w-full block">
                <Button className="w-full">Create Trial Announcement</Button>
              </Link>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Link href="/dashboard/scout/discover" className="w-full block">
                <Button variant="outline" className="w-full justify-start gap-2 h-12"><Search className="w-4 h-4 text-muted-foreground" /> Advanced Player Search</Button>
              </Link>
              <Link href="/dashboard/scout/ai-assistant" className="w-full block">
                <Button variant="outline" className="w-full justify-start gap-2 h-12"><Search className="w-4 h-4 text-muted-foreground" /> Ask AI Assistant</Button>
              </Link>
              <Link href="/dashboard/scout/inbox" className="w-full block">
                <Button variant="outline" className="w-full justify-start gap-2 h-12"><CheckCircle className="w-4 h-4 text-muted-foreground" /> Check Messages</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}