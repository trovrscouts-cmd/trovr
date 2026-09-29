import { prisma } from "@/lib/prisma";

// ─── Par Values by Format and Level ───────────────────────────────────────────
// Par represents an "average" performance at that level. Anything above = positive contribution.

const PAR_BATTING: Record<string, Record<string, { runs: number; strikeRate: number }>> = {
  T20: {
    CLUB:          { runs: 15, strikeRate: 100 },
    ZONAL:         { runs: 18, strikeRate: 105 },
    DISTRICT:      { runs: 20, strikeRate: 110 },
    UNIVERSITY:    { runs: 20, strikeRate: 108 },
    CORPORATE:     { runs: 18, strikeRate: 105 },
    DIVISION_5:    { runs: 22, strikeRate: 112 },
    DIVISION_4:    { runs: 25, strikeRate: 115 },
    DIVISION_3:    { runs: 28, strikeRate: 118 },
    DIVISION_2:    { runs: 30, strikeRate: 120 },
    DIVISION_1:    { runs: 32, strikeRate: 125 },
    STATE:         { runs: 35, strikeRate: 128 },
    NATIONAL:      { runs: 40, strikeRate: 135 },
    INTERNATIONAL: { runs: 45, strikeRate: 140 },
  },
  ONE_DAY: {
    CLUB:          { runs: 25, strikeRate: 65 },
    ZONAL:         { runs: 28, strikeRate: 68 },
    DISTRICT:      { runs: 30, strikeRate: 70 },
    UNIVERSITY:    { runs: 30, strikeRate: 70 },
    CORPORATE:     { runs: 28, strikeRate: 68 },
    DIVISION_5:    { runs: 32, strikeRate: 72 },
    DIVISION_4:    { runs: 35, strikeRate: 75 },
    DIVISION_3:    { runs: 38, strikeRate: 78 },
    DIVISION_2:    { runs: 40, strikeRate: 80 },
    DIVISION_1:    { runs: 42, strikeRate: 82 },
    STATE:         { runs: 45, strikeRate: 85 },
    NATIONAL:      { runs: 50, strikeRate: 90 },
    INTERNATIONAL: { runs: 55, strikeRate: 95 },
  },
  MULTI_DAY: {
    CLUB:          { runs: 30, strikeRate: 45 },
    ZONAL:         { runs: 35, strikeRate: 47 },
    DISTRICT:      { runs: 40, strikeRate: 48 },
    UNIVERSITY:    { runs: 38, strikeRate: 47 },
    CORPORATE:     { runs: 30, strikeRate: 45 },
    DIVISION_5:    { runs: 42, strikeRate: 48 },
    DIVISION_4:    { runs: 45, strikeRate: 50 },
    DIVISION_3:    { runs: 48, strikeRate: 50 },
    DIVISION_2:    { runs: 50, strikeRate: 52 },
    DIVISION_1:    { runs: 52, strikeRate: 52 },
    STATE:         { runs: 55, strikeRate: 53 },
    NATIONAL:      { runs: 60, strikeRate: 55 },
    INTERNATIONAL: { runs: 65, strikeRate: 57 },
  },
};

const PAR_BOWLING: Record<string, Record<string, { wickets: number; economy: number }>> = {
  T20: {
    CLUB:          { wickets: 1, economy: 9.0 },
    ZONAL:         { wickets: 1, economy: 8.5 },
    DISTRICT:      { wickets: 1, economy: 8.0 },
    UNIVERSITY:    { wickets: 1, economy: 8.2 },
    CORPORATE:     { wickets: 1, economy: 8.5 },
    DIVISION_5:    { wickets: 1, economy: 8.0 },
    DIVISION_4:    { wickets: 1, economy: 7.8 },
    DIVISION_3:    { wickets: 2, economy: 7.5 },
    DIVISION_2:    { wickets: 2, economy: 7.2 },
    DIVISION_1:    { wickets: 2, economy: 7.0 },
    STATE:         { wickets: 2, economy: 6.8 },
    NATIONAL:      { wickets: 2, economy: 6.5 },
    INTERNATIONAL: { wickets: 2, economy: 6.0 },
  },
  ONE_DAY: {
    CLUB:          { wickets: 1, economy: 6.5 },
    ZONAL:         { wickets: 1, economy: 6.2 },
    DISTRICT:      { wickets: 1, economy: 6.0 },
    UNIVERSITY:    { wickets: 1, economy: 6.0 },
    CORPORATE:     { wickets: 1, economy: 6.2 },
    DIVISION_5:    { wickets: 2, economy: 5.8 },
    DIVISION_4:    { wickets: 2, economy: 5.5 },
    DIVISION_3:    { wickets: 2, economy: 5.2 },
    DIVISION_2:    { wickets: 2, economy: 5.0 },
    DIVISION_1:    { wickets: 2, economy: 4.8 },
    STATE:         { wickets: 2, economy: 4.7 },
    NATIONAL:      { wickets: 3, economy: 4.5 },
    INTERNATIONAL: { wickets: 3, economy: 4.2 },
  },
  MULTI_DAY: {
    CLUB:          { wickets: 2, economy: 4.0 },
    ZONAL:         { wickets: 2, economy: 3.8 },
    DISTRICT:      { wickets: 2, economy: 3.7 },
    UNIVERSITY:    { wickets: 2, economy: 3.7 },
    CORPORATE:     { wickets: 2, economy: 3.8 },
    DIVISION_5:    { wickets: 3, economy: 3.5 },
    DIVISION_4:    { wickets: 3, economy: 3.3 },
    DIVISION_3:    { wickets: 3, economy: 3.2 },
    DIVISION_2:    { wickets: 3, economy: 3.0 },
    DIVISION_1:    { wickets: 3, economy: 2.9 },
    STATE:         { wickets: 4, economy: 2.8 },
    NATIONAL:      { wickets: 4, economy: 2.7 },
    INTERNATIONAL: { wickets: 4, economy: 2.5 },
  },
};

// ─── Per-Match Score Calculation ───────────────────────────────────────────────

function calcBattingPMS(stat: any): number {
  const format = stat.matchType || "T20";
  const level = stat.matchLevel || "CLUB";
  const par = PAR_BATTING[format]?.[level] || PAR_BATTING["T20"]["CLUB"];

  const runs = stat.runsScored ?? 0;
  const balls = stat.ballsFaced ?? 0;
  const sr = balls > 0 ? (runs / balls) * 100 : 0;

  // Normalize: 0 at par, positive above par
  const runsScore = Math.min(50, Math.max(-20, ((runs - par.runs) / par.runs) * 50));
  const srScore = Math.min(30, Math.max(-15, ((sr - par.strikeRate) / par.strikeRate) * 30));

  return Math.round((runsScore + srScore) + 50); // Center around 50
}

function calcBowlingPMS(stat: any): number {
  const format = stat.matchType || "T20";
  const level = stat.matchLevel || "CLUB";
  const par = PAR_BOWLING[format]?.[level] || PAR_BOWLING["T20"]["CLUB"];

  const wickets = stat.wickets ?? 0;
  const overs = stat.oversBowled ?? 0;
  const runs = stat.runsConceded ?? 0;
  const economy = overs > 0 ? runs / overs : 99;

  if (overs < 0.5) return 50; // Not enough bowling data

  const wicketScore = Math.min(40, Math.max(-20, ((wickets - par.wickets) / Math.max(par.wickets, 1)) * 40));
  const ecoScore = Math.min(30, Math.max(-15, ((par.economy - economy) / par.economy) * 30));

  return Math.round((wicketScore + ecoScore) + 50);
}

function calcFieldingPMS(stat: any): number {
  const catches = stat.catches ?? 0;
  const stumpings = stat.stumpings ?? 0;
  const runOuts = stat.runOuts ?? 0;
  const total = catches + stumpings + runOuts;
  // Average per match across all levels is ~0.3 dismissals
  return Math.round(Math.min(100, 50 + ((total - 0.3) / 0.3) * 20));
}

// ─── EWMA Rolling Average ──────────────────────────────────────────────────────

function ewmaRolling(scores: number[], alpha: number = 0.3): number {
  if (scores.length === 0) return 50;
  // Most recent first — higher weight to recent matches
  let ewma = scores[scores.length - 1]; // Start from oldest
  for (let i = scores.length - 2; i >= 0; i--) {
    ewma = alpha * scores[i] + (1 - alpha) * ewma;
  }
  return Math.round(ewma);
}

// Cap single-match impact at ±8 points from previous EWMA
function cappedUpdate(prev: number, newScore: number, cap: number = 8): number {
  const delta = newScore - prev;
  const capped = Math.max(-cap, Math.min(cap, delta));
  return Math.round(prev + capped);
}

// ─── Role Weights for Composite IQ ────────────────────────────────────────────

const ROLE_WEIGHTS: Record<string, { batting: number; bowling: number; fielding: number }> = {
  BATTING:               { batting: 0.65, bowling: 0.15, fielding: 0.20 },
  BOWLING:               { batting: 0.15, bowling: 0.65, fielding: 0.20 },
  BOTH:                  { batting: 0.40, bowling: 0.40, fielding: 0.20 },
  WICKETKEEPER_BATTING:  { batting: 0.55, bowling: 0.05, fielding: 0.40 },
};

// ─── Main IQ Calculation ───────────────────────────────────────────────────────

export interface CricRiseIQResult {
  composite: number;       // 0-100 overall IQ
  battingRating: number;   // 0-100
  bowlingRating: number;   // 0-100
  fieldingRating: number;  // 0-100
  isProvisional: boolean;  // true if < 5 verified matches
  matchCount: number;
  verifiedCount: number;
  consistencyIndex: number; // 0-100 (100 = perfectly consistent)
  trend: "RISING" | "FALLING" | "STABLE";
}

export async function calculateCricRiseIQ(userId: string): Promise<CricRiseIQResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      stats: { orderBy: { date: "asc" } }, // oldest first for EWMA
      profile: true,
    }
  });

  const EMPTY: CricRiseIQResult = {
    composite: 0,
    battingRating: 0,
    bowlingRating: 0,
    fieldingRating: 0,
    isProvisional: true,
    matchCount: 0,
    verifiedCount: 0,
    consistencyIndex: 0,
    trend: "STABLE",
  };

  if (!user || user.stats.length === 0) return EMPTY;

  const stats = user.stats;
  const verifiedStats = stats.filter(s => s.scorecardVerified);
  const verifiedCount = verifiedStats.length;

  // Use verified stats for score calculation; fall back to all stats if < 3 verified
  const scoringStats = verifiedCount >= 3 ? verifiedStats : stats;
  const isProvisional = verifiedCount < 5;

  if (scoringStats.length === 0) return { ...EMPTY, matchCount: stats.length };

  // Calculate PMS for each match
  const battingPMS = scoringStats.map(calcBattingPMS);
  const bowlingPMS = scoringStats.map(calcBowlingPMS);
  const fieldingPMS = scoringStats.map(calcFieldingPMS);

  // EWMA rolling averages
  let battingRating = ewmaRolling(battingPMS);
  let bowlingRating = ewmaRolling(bowlingPMS);
  let fieldingRating = ewmaRolling(fieldingPMS);

  // Clamp to 0-100
  battingRating = Math.min(100, Math.max(0, battingRating));
  bowlingRating = Math.min(100, Math.max(0, bowlingRating));
  fieldingRating = Math.min(100, Math.max(0, fieldingRating));

  // Composite IQ using role weights
  const playerRole = user.profile?.playerRole || "BATTING";
  const weights = ROLE_WEIGHTS[playerRole] || ROLE_WEIGHTS.BATTING;

  const composite = Math.round(
    battingRating * weights.batting +
    bowlingRating * weights.bowling +
    fieldingRating * weights.fielding
  );

  // Consistency Index — inverse of standard deviation of composite scores
  const allComposites = scoringStats.map((_, i) => {
    const b = battingPMS[i];
    const bo = bowlingPMS[i];
    const f = fieldingPMS[i];
    return Math.round(b * weights.batting + bo * weights.bowling + f * weights.fielding);
  });

  let consistencyIndex = 100;
  if (allComposites.length >= 3) {
    const mean = allComposites.reduce((a, b) => a + b, 0) / allComposites.length;
    const variance = allComposites.reduce((acc, v) => acc + (v - mean) ** 2, 0) / allComposites.length;
    const stdDev = Math.sqrt(variance);
    // Lower stdDev = higher consistency. Cap at 30 stdDev = 0 consistency
    consistencyIndex = Math.round(Math.max(0, 100 - (stdDev / 30) * 100));
  }

  // Trend — compare last 3 vs previous 3
  let trend: "RISING" | "FALLING" | "STABLE" = "STABLE";
  if (allComposites.length >= 6) {
    const recent3 = allComposites.slice(-3);
    const prev3 = allComposites.slice(-6, -3);
    const recentAvg = recent3.reduce((a, b) => a + b, 0) / 3;
    const prevAvg = prev3.reduce((a, b) => a + b, 0) / 3;
    if (recentAvg > prevAvg + 5) trend = "RISING";
    else if (recentAvg < prevAvg - 5) trend = "FALLING";
  }

  return {
    composite: Math.min(100, Math.max(0, composite)),
    battingRating,
    bowlingRating,
    fieldingRating,
    isProvisional,
    matchCount: stats.length,
    verifiedCount,
    consistencyIndex,
    trend,
  };
}

// ─── Update functions ──────────────────────────────────────────────────────────

export async function updatePlayerIQScore(userId: string): Promise<number> {
  const iq = await calculateCricRiseIQ(userId);

  await prisma.user.update({
    where: { id: userId },
    data: {
      trovIqScore: iq.composite,
      trovIqBattingRating: iq.battingRating,
      trovIqBowlingRating: iq.bowlingRating,
      trovIqFieldingRating: iq.fieldingRating,
      trovIqIsProvisional: iq.isProvisional,
      trovIqLastUpdated: new Date(),
    }
  });

  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { playerRole: true, state: true }
  });

  await prisma.leaderboardEntry.upsert({
    where: { userId },
    update: {
      iqScore: iq.composite,
      battingRating: iq.battingRating,
      bowlingRating: iq.bowlingRating,
      fieldingRating: iq.fieldingRating,
      isProvisional: iq.isProvisional,
      playerRole: profile?.playerRole || null,
      state: profile?.state || null,
      weekOf: new Date(),
    },
    create: {
      userId,
      iqScore: iq.composite,
      battingRating: iq.battingRating,
      bowlingRating: iq.bowlingRating,
      fieldingRating: iq.fieldingRating,
      isProvisional: iq.isProvisional,
      playerRole: profile?.playerRole || null,
      state: profile?.state || null,
    }
  });

  return iq.composite;
}

// Keep old function name for backward compatibility
export async function calculatePlayerIQ(userId: string) {
  const iq = await calculateCricRiseIQ(userId);
  return {
    ...iq,
    // Legacy fields mapped to new values
    total: iq.composite,
    verificationRate: Math.round((iq.verifiedCount / Math.max(iq.matchCount, 1)) * 25),
    statDepth: Math.min(20, iq.matchCount),
    formatDiversity: 5,
    performanceTrend: iq.trend === "RISING" ? 20 : iq.trend === "FALLING" ? 5 : 10,
    coachEndorsed: 0,
    academyVerified: 0,
    recency: 5,
  };
}

// ─── Coach Rating ──────────────────────────────────────────────────────────────

export async function calculateCoachRating(coachUserId: string): Promise<number | null> {
  const coachProfile = await prisma.coachProfile.findUnique({
    where: { userId: coachUserId },
    include: {
      students: {
        where: { status: "ACCEPTED" },
        include: {
          player: {
            include: {
              stats: { orderBy: { date: "asc" } }
            }
          }
        }
      }
    }
  });

  if (!coachProfile || coachProfile.students.length < 3) return null;

  // Only count students who joined at least 90 days ago
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const eligibleStudents = coachProfile.students.filter(
    s => new Date(s.createdAt) < ninetyDaysAgo
  );

  if (eligibleStudents.length < 3) return null;

  let totalImprovement = 0;
  let validStudents = 0;

  for (const studentRel of eligibleStudents) {
    const player = studentRel.player;
    const stats = player.stats;

    if (stats.length < 4) continue;

    // Split stats: before coach vs after coach
    const coachStartDate = new Date(studentRel.createdAt);
    const beforeStats = stats.filter(s => new Date(s.date) < coachStartDate);
    const afterStats = stats.filter(s => new Date(s.date) >= coachStartDate);

    if (beforeStats.length < 2 || afterStats.length < 2) continue;

    // Calculate average composite before and after
    const avgBefore = beforeStats.reduce((acc, s) => {
      return acc + calcBattingPMS(s) * 0.5 + calcBowlingPMS(s) * 0.3 + calcFieldingPMS(s) * 0.2;
    }, 0) / beforeStats.length;

    const avgAfter = afterStats.reduce((acc, s) => {
      return acc + calcBattingPMS(s) * 0.5 + calcBowlingPMS(s) * 0.3 + calcFieldingPMS(s) * 0.2;
    }, 0) / afterStats.length;

    const improvement = avgAfter - avgBefore;
    totalImprovement += improvement;
    validStudents++;
  }

  if (validStudents === 0) return null;

  const avgImprovement = totalImprovement / validStudents;

  // Convert to 0-10 scale
  // +20 improvement = 10, 0 = 5, -20 = 0
  const rating = Math.min(10, Math.max(0, ((avgImprovement + 20) / 40) * 10));
  return Math.round(rating * 10) / 10;
}

export async function updateCoachRating(coachUserId: string): Promise<void> {
  const rating = await calculateCoachRating(coachUserId);
  if (rating !== null) {
    await prisma.user.update({
      where: { id: coachUserId },
      data: {
        coachRating: rating,
        coachRatingLastUpdated: new Date(),
      }
    });
  }
}

// ─── Academy Ranking ───────────────────────────────────────────────────────────

export async function calculateAcademyRanking(academyUserId: string): Promise<number | null> {
  // Get all verified enrolled players
  const enrolledProfiles = await prisma.profile.findMany({
    where: { academyId: academyUserId, academyVerified: true },
    include: {
      user: {
        select: {
          trovIqScore: true,
          trovIqIsProvisional: true,
          stats: { orderBy: { date: "asc" } }
        }
      }
    }
  });

  if (enrolledProfiles.length < 3) return null;

  const players = enrolledProfiles.map(p => p.user);
  const activePlayers = players.filter(p => !p.trovIqIsProvisional);

  if (activePlayers.length < 3) return null;

  // 1. Average IQ of top-N players (rewards depth, not just having one star)
  const topN = Math.min(10, Math.ceil(activePlayers.length * 0.5));
  const sortedByIQ = [...activePlayers].sort((a, b) => (b.trovIqScore || 0) - (a.trovIqScore || 0));
  const topNIQ = sortedByIQ.slice(0, topN).reduce((s, p) => s + (p.trovIqScore || 0), 0) / topN;
  const iqScore = topNIQ; // 0-100

  // 2. Development delta — average IQ improvement over last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  let totalDelta = 0;
  let deltaCount = 0;

  for (const player of activePlayers) {
    const oldStats = player.stats.filter(s => new Date(s.date) < sixMonthsAgo);
    const newStats = player.stats.filter(s => new Date(s.date) >= sixMonthsAgo);
    if (oldStats.length < 2 || newStats.length < 2) continue;

    const oldAvg = oldStats.slice(-3).reduce((s, st) => s + calcBattingPMS(st) * 0.5 + calcBowlingPMS(st) * 0.3 + calcFieldingPMS(st) * 0.2, 0) / Math.min(3, oldStats.length);
    const newAvg = newStats.slice(-3).reduce((s, st) => s + calcBattingPMS(st) * 0.5 + calcBowlingPMS(st) * 0.3 + calcFieldingPMS(st) * 0.2, 0) / Math.min(3, newStats.length);

    totalDelta += (newAvg - oldAvg);
    deltaCount++;
  }

  const developmentScore = deltaCount > 0
    ? Math.min(100, Math.max(0, 50 + (totalDelta / deltaCount)))
    : 50;

  // 3. Scale score — capped at diminishing returns after 30 players
  const scaleScore = Math.min(100, (activePlayers.length / 30) * 100);

  // Composite: 50% IQ pool, 35% development, 15% scale
  const ranking = Math.round(
    iqScore * 0.50 +
    developmentScore * 0.35 +
    scaleScore * 0.15
  );

  return Math.min(100, Math.max(0, ranking));
}

export async function updateAcademyRanking(academyUserId: string): Promise<void> {
  const ranking = await calculateAcademyRanking(academyUserId);
  if (ranking !== null) {
    await prisma.user.update({
      where: { id: academyUserId },
      data: {
        academyRanking: ranking,
        academyRankingLastUpdated: new Date(),
      }
    });
  }
}