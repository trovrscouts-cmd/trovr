import { prisma } from "@/lib/prisma";

export type SubscriptionTier = "FREE" | "PRO";

export interface SubscriptionInfo {
  tier: SubscriptionTier;
  isPro: boolean;
  isFree: boolean;
  status: string | null;
  expiresAt: Date | null;
  period: string | null;
  daysRemaining: number | null;
}

export async function getUserSubscription(userId: string): Promise<SubscriptionInfo> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      subscriptionTier: true,
      subscriptionStatus: true,
      subscriptionExpiresAt: true,
      subscriptionPeriod: true,
    }
  });

  if (!user) {
    return { tier: "FREE", isPro: false, isFree: true, status: null, expiresAt: null, period: null, daysRemaining: null };
  }

  const now = new Date();
  const isActive = user.subscriptionStatus === "ACTIVE";
  const notExpired = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) > now : false;
  const isPro = user.subscriptionTier === "PRO" && isActive && notExpired;

  let daysRemaining: number | null = null;
  if (isPro && user.subscriptionExpiresAt) {
    const diff = new Date(user.subscriptionExpiresAt).getTime() - now.getTime();
    daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  return {
    tier: isPro ? "PRO" : "FREE",
    isPro,
    isFree: !isPro,
    status: user.subscriptionStatus,
    expiresAt: user.subscriptionExpiresAt,
    period: user.subscriptionPeriod,
    daysRemaining,
  };
}

// Free tier limits per role
export const FREE_LIMITS = {
  player: {
    maxClips: 5,
    maxStatEntries: 10,
    maxScorecardVerifications: 3,
    maxTrialApplicationsPerMonth: 3,
    canInitiateMessages: false,
    aiInsightsRefresh: false,
  },
  scout: {
    maxShortlist: 10,
    maxTrialPostsPerMonth: 2,
    maxAiMessagesPerDay: 10,
    canInitiateMessages: false,
    canWatchAllClips: false,
    maxClipsPerPlayer: 2,
  },
  academy: {
    maxVerifiedPlayers: 10,
    maxCoaches: 2,
    maxTrialPostsPerMonth: 1,
    canInitiateMessages: false,
    canViewPlayerStats: false,
  },
  coach: {
    maxStudents: 5,
    canViewStudentStats: false,
    canInitiateMessages: false,
  }
};

export const PRO_LIMITS = {
  player: {
    maxClips: 15,
    maxStatEntries: Infinity,
    maxScorecardVerifications: Infinity,
    maxTrialApplicationsPerMonth: Infinity,
    canInitiateMessages: true,
    aiInsightsRefresh: true,
    monthlyBoosts: 1,
  },
  scout: {
    maxShortlist: Infinity,
    maxTrialPostsPerMonth: Infinity,
    maxAiMessagesPerDay: Infinity,
    canInitiateMessages: true,
    canWatchAllClips: true,
    maxClipsPerPlayer: Infinity,
  },
  academy: {
    maxVerifiedPlayers: Infinity,
    maxCoaches: Infinity,
    maxTrialPostsPerMonth: Infinity,
    canInitiateMessages: true,
    canViewPlayerStats: true,
  },
  coach: {
    maxStudents: Infinity,
    canViewStudentStats: true,
    canInitiateMessages: true,
  }
};

// Helper to get plan ID from env
export function getPlanId(role: string, period: string): string {
  const key = `PLAN_${role.toUpperCase()}_${period.toUpperCase()}`;
  const planId = process.env[key];
  if (!planId) throw new Error(`Plan ID not found for ${key}`);
  return planId;
}
