import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Star, Shield, Medal } from "lucide-react";
import BackButton from "@/components/ui/BackButton";

export default async function AchievementsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const userId = session.user.id;

  // 1. Fetch Stats to auto-calculate badges
  const stats = await prisma.playerStat.findMany({
    where: { userId }
  });

  // 2. Fetch existing achievements
  const existingAchievements = await prisma.achievement.findMany({
    where: { userId }
  });
  const existingTitles = existingAchievements.map(a => a.title);

  // 3. Auto-badge logic
  const newAchievements: any[] = [];
  
  if (stats.length > 0 && !existingTitles.includes("First Match")) {
    newAchievements.push({ userId, title: "First Match", type: "AUTO_BADGE" });
  }

  const hasFifty = stats.some(s => (s.runsScored || 0) >= 50);
  if (hasFifty && !existingTitles.includes("Half Century")) {
    newAchievements.push({ userId, title: "Half Century", type: "AUTO_BADGE" });
  }

  const hasCentury = stats.some(s => (s.runsScored || 0) >= 100);
  if (hasCentury && !existingTitles.includes("Century Maker")) {
    newAchievements.push({ userId, title: "Century Maker", type: "AUTO_BADGE" });
  }

  const hasFiveWickets = stats.some(s => (s.wickets || 0) >= 5);
  if (hasFiveWickets && !existingTitles.includes("5-Wicket Haul")) {
    newAchievements.push({ userId, title: "5-Wicket Haul", type: "AUTO_BADGE" });
  }

  if (stats.length >= 10 && !existingTitles.includes("Veteran")) {
    newAchievements.push({ userId, title: "Veteran", type: "AUTO_BADGE" });
  }

  // 4. Save new achievements
  if (newAchievements.length > 0) {
    await prisma.achievement.createMany({
      data: newAchievements
    });
  }

  // 5. Fetch all achievements to display
  const allAchievements = await prisma.achievement.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "star": return <Star className="w-8 h-8 text-secondary" />;
      case "medal": return <Medal className="w-8 h-8 text-secondary" />;
      case "shield": return <Shield className="w-8 h-8 text-primary" />;
      case "trophy": default: return <Trophy className="w-8 h-8 text-accent" />;
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">Achievements & Badges</h1>
        <p className="text-muted-foreground">Unlock badges automatically by logging your stats.</p>
      </div>

      {allAchievements.length === 0 ? (
        <Card className="border-dashed bg-muted/20">
          <CardContent className="p-12 text-center flex flex-col items-center justify-center text-muted-foreground">
            <Trophy className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg">You haven't unlocked any achievements yet.</p>
            <p className="text-sm mt-2">Go to the Stats page and start logging your matches!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allAchievements.map(achievement => (
            <Card key={achievement.id} className="border-border hover:border-accent transition-colors overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-accent/10 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
              <CardContent className="p-6">
                <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-4 shadow-lg relative z-10 group-hover:scale-110 transition-transform">
                  {getIcon("trophy")}
                </div>
                <h3 className="text-xl font-bold text-white mb-2 relative z-10">{achievement.title}</h3>
                <p className="text-sm text-muted-foreground relative z-10">
                  {(achievement as any).issuingBody ? `Issued by ${(achievement as any).issuingBody}` : `Earned in ${(achievement as any).year || new Date(achievement.createdAt).getFullYear()}`}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
