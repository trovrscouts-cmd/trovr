import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getUserSubscription } from "@/lib/subscription";
import { getMatchLevelLabel } from "@/lib/matchLevels";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if ((session.user as any).role !== "ACADEMY") {
    return NextResponse.json({ error: "Only academies can export pipelines" }, { status: 403 });
  }

  const sub = await getUserSubscription(session.user.id);
  if (!sub.isPro) {
    return NextResponse.json({
      error: "Talent Pipeline Export is a Pro Academy feature.",
      upgradeRequired: true,
    }, { status: 403 });
  }

  const academy = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true }
  });

  const verifiedProfiles = await prisma.profile.findMany({
    where: { academyId: session.user.id, academyVerified: true },
    include: {
      user: {
        include: {
          stats: { orderBy: { date: "desc" }, take: 20 },
          endorsementsReceived: {
            where: { isPublic: true },
            include: { coach: { select: { name: true, coachProfile: { select: { isVerified: true, specialization: true } } } } },
            take: 1,
          }
        }
      }
    },
    orderBy: { user: { trovIqScore: "desc" } },
    take: 100,
  });

  const players = verifiedProfiles.map(p => {
    const user = p.user;
    const stats = user.stats;
    const totalRuns = stats.reduce((s, st) => s + (st.runsScored || 0), 0);
    const totalWickets = stats.reduce((s, st) => s + (st.wickets || 0), 0);
    const verifiedCount = stats.filter(s => s.scorecardVerified).length;
    const endorsement = user.endorsementsReceived[0];

    // Highest match level achieved
    const levelOrder = ["INTERNATIONAL", "NATIONAL", "STATE", "DISTRICT", "DIVISION_1", "DIVISION_2", "DIVISION_3", "DIVISION_4", "DIVISION_5", "UNIVERSITY", "CORPORATE", "ZONAL", "CLUB"];
    const playedLevels = [...new Set(stats.map(s => s.matchLevel).filter(Boolean))];
    const highestLevel = levelOrder.find(l => playedLevels.includes(l)) || "CLUB";

    return {
      name: user.name || "Unknown",
      role: p.playerRole?.replace("_", "-") || "N/A",
      city: p.city || "N/A",
      state: p.state || "N/A",
      iqScore: Math.round(user.trovIqScore || 0),
      matches: stats.length,
      verifiedMatches: verifiedCount,
      totalRuns,
      totalWickets,
      battingStyle: p.battingStyle || "N/A",
      bowlingStyle: p.bowlingStyle || "N/A",
      bowlingSpeedKmh: p.bowlingSpeedKmh ? `${p.bowlingSpeedKmh} km/h` : "N/A",
      highestMatchLevel: getMatchLevelLabel(highestLevel),
      endorsement: endorsement?.content || "None",
      endorsedBy: endorsement?.coach.name || "None",
      endorserVerified: endorsement?.coach.coachProfile?.isVerified ? "Yes" : "No",
    };
  });

  return NextResponse.json({
    academy: {
      name: academy?.profile?.organization || academy?.name || "Academy",
      city: academy?.profile?.city || "",
      state: academy?.profile?.state || "",
    },
    exportedAt: new Date().toISOString(),
    totalPlayers: players.length,
    players,
  });
}