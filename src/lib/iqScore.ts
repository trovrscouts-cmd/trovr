import { prisma } from "@/lib/prisma";

export interface IQComponents {
  verificationRate: number;   // 0-25 points
  statDepth: number;          // 0-20 points
  formatDiversity: number;    // 0-10 points
  performanceTrend: number;   // 0-20 points
  coachEndorsed: number;      // 0-10 points
  academyVerified: number;    // 0-10 points
  recency: number;            // 0-5 points
  total: number;              // 0-100
}

export async function calculatePlayerIQ(userId: string): Promise<IQComponents> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      stats: { orderBy: { date: "desc" }, take: 20 },
      profile: true,
    }
  });

  if (!user || user.stats.length === 0) {
    return {
      verificationRate: 0,
      statDepth: 0,
      formatDiversity: 0,
      performanceTrend: 0,
      coachEndorsed: 0,
      academyVerified: 0,
      recency: 0,
      total: 0
    };
  }

  const stats = user.stats;
  const totalStats = stats.length;

  // 1. Verification Rate — 0 to 25 points
  const verifiedCount = stats.filter(s => s.scorecardVerified).length;
  const verificationRate = Math.round((verifiedCount / totalStats) * 25);

  // 2. Stat Depth — 0 to 20 points (1 point per match, max 20)
  const statDepth = Math.min(20, totalStats);

  // 3. Format Diversity — 0 to 10 points
  const formats = new Set(stats.map(s => s.matchType));
  const formatDiversity = formats.size === 1 ? 3 : formats.size === 2 ? 7 : 10;

  // 4. Performance Trend — 0 to 20 points
  let performanceTrend = 10; // neutral baseline
  if (stats.length >= 10) {
    const recent5 = stats.slice(0, 5);
    const prev5 = stats.slice(5, 10);

    const recentRuns = recent5.reduce((s, st) => s + (st.runsScored || 0), 0) / 5;
    const prevRuns = prev5.reduce((s, st) => s + (st.runsScored || 0), 0) / 5;

    const getEco = (st: any) =>
      st.oversBowled && st.runsConceded
        ? st.runsConceded / st.oversBowled
        : null;

    const recentEcos = recent5.map(getEco).filter(Boolean) as number[];
    const prevEcos = prev5.map(getEco).filter(Boolean) as number[];
    const recentEco = recentEcos.length
      ? recentEcos.reduce((a, b) => a + b) / recentEcos.length
      : null;
    const prevEco = prevEcos.length
      ? prevEcos.reduce((a, b) => a + b) / prevEcos.length
      : null;

    let improving = false;
    if (recentRuns > prevRuns * 1.1) improving = true;
    if (recentEco && prevEco && recentEco < prevEco * 0.9) improving = true;

    const declining =
      recentRuns < prevRuns * 0.8 ||
      (recentEco && prevEco && recentEco > prevEco * 1.1);

    performanceTrend = improving ? 20 : declining ? 5 : 10;
  }

  // 5. Coach Endorsed — 0 to 10 points
  // Check if player has an accepted coach relationship
  const coachRelation = await prisma.coachStudent.findFirst({
    where: { playerId: userId, status: "ACCEPTED" },
    include: { coach: { include: { user: { select: { accountStatus: true } } } } }
  });
  const coachEndorsed = coachRelation ? 10 : 0;

  // 6. Academy Verified — 0 to 10 points
  const academyVerified = user.profile?.academyVerified ? 10 : 0;

  // 7. Recency — 0 to 5 points
  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
  const hasRecentStat = stats.some(s => new Date(s.date) > sixtyDaysAgo);
  const recency = hasRecentStat ? 5 : 0;

  const total = Math.min(
    100,
    Math.round(
      verificationRate +
      statDepth +
      formatDiversity +
      performanceTrend +
      coachEndorsed +
      academyVerified +
      recency
    )
  );

  return {
    verificationRate,
    statDepth,
    formatDiversity,
    performanceTrend,
    coachEndorsed,
    academyVerified,
    recency,
    total,
  };
}

export async function updatePlayerIQScore(userId: string): Promise<number> {
  const iq = await calculatePlayerIQ(userId);

  await prisma.user.update({
    where: { id: userId },
    data: {
      trovIqScore: iq.total,
      trovIqLastUpdated: new Date(),
    }
  });

  // Update leaderboard entry
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { playerRole: true, state: true }
  });

  await prisma.leaderboardEntry.upsert({
    where: { userId },
    update: {
      iqScore: iq.total,
      playerRole: profile?.playerRole || null,
      state: profile?.state || null,
      weekOf: new Date(),
    },
    create: {
      userId,
      iqScore: iq.total,
      playerRole: profile?.playerRole || null,
      state: profile?.state || null,
    }
  });

  return iq.total;
}