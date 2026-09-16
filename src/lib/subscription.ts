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

export const FREE_LIMITS = {
  player: {
    maxStatEntries: 5,
    maxClips: 5,
    maxTrialApplicationsPerMonth: 3,
    canInitiateMessages: false,
    aiReportsRefreshable: false,
  },
  scout: {
    maxShortlist: 10,
    maxTrialPostsPerMonth: 2,
    maxAiMessagesPerDay: 10,
    maxClipsPerPlayer: 2,
    canInitiateMessages: false,
    canSeeAllClips: false,
  },
  academy: {
    maxVerifiedPlayers: 10,
    maxCoaches: 2,
    maxTrialPostsPerMonth: 1,
    canInitiateMessages: false,
  },
  coach: {
    maxStudents: 5,
    canInitiateMessages: false,
  }
  
};
export function getPlanId(role: string, period: string): string {
  const key = `PLAN_${role.toUpperCase()}_${period.toUpperCase()}`;
  const planId = process.env[key];
  if (!planId) throw new Error(`Plan ID not found for ${key}`);
  return planId;
}