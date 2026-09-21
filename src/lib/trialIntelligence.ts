import { prisma } from "@/lib/prisma";

export async function rankTrialApplicants(
  trialId: string,
  scoutId: string
): Promise<void> {
  const trial = await prisma.trialAnnouncement.findUnique({
    where: { id: trialId },
    include: {
      applications: {
        include: {
          player: {
            include: {
              profile: true,
              stats: { orderBy: { date: "desc" }, take: 10 }
            }
          }
        }
      }
    }
  });

  if (!trial || trial.applications.length === 0) return;

  // Get scout's historical acceptance patterns
  const scoutHistory = await prisma.trialApplication.findMany({
    where: {
      trial: { userId: scoutId },
      status: { in: ["ACCEPTED", "REJECTED"] },
      NOT: { trialId }
    },
    include: {
      player: { include: { profile: true } }
    },
    take: 100
  });

  const acceptedProfiles = scoutHistory
    .filter(a => a.status === "ACCEPTED")
    .map(a => a.player.profile);

  // Score each applicant 0-100
  for (const app of trial.applications) {
    const player = app.player;
    const profile = player.profile;
    const stats = player.stats;

    let score = 0;

    // IQ Score component (0-40 points)
    if (player.trovIqScore) {
      score += (player.trovIqScore / 100) * 40;
    }

    // Verification rate (0-20 points)
    const verifiedCount = stats.filter(s => s.scorecardVerified).length;
    const verifyRate = stats.length > 0 ? verifiedCount / stats.length : 0;
    score += verifyRate * 20;

    // Academy verified (0-15 points)
    if (profile?.academyVerified) score += 15;

    // Recent activity (0-15 points)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentStats = stats.filter(
      s => new Date(s.date) > thirtyDaysAgo
    );
    if (recentStats.length > 0) score += 15;

    // State match with scout's accepted players (0-10 points)
    const scoutProfile = await prisma.profile.findUnique({
      where: { userId: scoutId },
      select: { state: true }
    });

    if (
      scoutProfile?.state &&
      profile?.state === scoutProfile.state
    ) {
      score += 10;
    }

    await prisma.trialApplication.update({
      where: { id: app.id },
      data: { matchScore: Math.round(score) }
    });
  }

  // Assign rank positions
  const updatedApps = await prisma.trialApplication.findMany({
    where: { trialId },
    orderBy: { matchScore: "desc" }
  });

  for (let i = 0; i < updatedApps.length; i++) {
    await prisma.trialApplication.update({
      where: { id: updatedApps[i].id },
      data: { rankPosition: i + 1 }
    });
  }
}