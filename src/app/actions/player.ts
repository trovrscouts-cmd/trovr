"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";

async function getEffectiveUserId(sessionUserId: string, targetUserId?: string) {
  // Parents removed — only allow acting on your own profile
  if (!targetUserId || targetUserId === sessionUserId) return sessionUserId;
  throw new Error("Unauthorized to act on behalf of this user");
}

export async function addPlayerStat(data: any) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    // CHECK FREE LIMIT
    const { getUserSubscription, FREE_LIMITS } = await import("@/lib/subscription");
    const sub = await getUserSubscription(session.user.id);

    if (sub.isFree) {
      const statCount = await prisma.playerStat.count({
        where: { userId: session.user.id }
      });
      if (statCount >= FREE_LIMITS.player.maxStatEntries) {
        return {
          error: `You have reached the free plan limit of ${FREE_LIMITS.player.maxStatEntries} match entries. Upgrade to Pro for unlimited stats.`,
          upgradeRequired: true,
        };
      }
    }
    // ... rest of existing addPlayerStat code stays exactly the same
    const effectiveUserId = await getEffectiveUserId(session.user.id, data.targetUserId);

    const { isPro } = await getUserSubscription(effectiveUserId);

    if (!isPro) {
      const count = await prisma.playerStat.count({ where: { userId: effectiveUserId } });
      if (count >= FREE_LIMITS.player.maxStatEntries) {
        return {
          error: `Free plan limit reached (${FREE_LIMITS.player.maxStatEntries} matches). Upgrade to Pro for unlimited stats.`,
          upgradeRequired: true,
          limit: FREE_LIMITS.player.maxStatEntries,
        };
      }
    }

    const stat = await prisma.playerStat.create({
      data: {
        userId: effectiveUserId,
        date: new Date(data.date),
        matchType: data.matchType,
        matchLevel: data.matchLevel || "CLUB",
        opponent: data.opponent,
        venue: data.venue,
        rolePlayed: data.rolePlayed,
        
        runsScored: data.runsScored,
        ballsFaced: data.ballsFaced,
        fours: data.fours,
        sixes: data.sixes,
        dismissal: data.dismissal,
        battingPos: data.battingPos,
        
        oversBowled: data.oversBowled,
        maidens: data.maidens,
        runsConceded: data.runsConceded,
        wickets: data.wickets,
        wides: data.wides,
        noBalls: data.noBalls,
        dots: data.dots,
        
        catches: data.catches,
        stumpings: data.stumpings,
        
        innings1Runs: data.innings1Runs,
        innings1Balls: data.innings1Balls,
        innings1Fours: data.innings1Fours,
        innings1Sixes: data.innings1Sixes,
        innings1Dismissal: data.innings1Dismissal,
        innings2Runs: data.innings2Runs,
        innings2Balls: data.innings2Balls,
        innings2Fours: data.innings2Fours,
        innings2Sixes: data.innings2Sixes,
        innings2Dismissal: data.innings2Dismissal,

        innings1Overs: data.innings1Overs,
        innings1Maidens: data.innings1Maidens,
        innings1RC: data.innings1RC,
        innings1Wickets: data.innings1Wickets,
        innings1Dots: data.innings1Dots,
        innings1Wides: data.innings1Wides,
        innings1NoBalls: data.innings1NoBalls,

        innings2Overs: data.innings2Overs,
        innings2Maidens: data.innings2Maidens,
        innings2RC: data.innings2RC,
        innings2Wickets: data.innings2Wickets,
        innings2Dots: data.innings2Dots,
        innings2Wides: data.innings2Wides,
        innings2NoBalls: data.innings2NoBalls,
        
        scorecardUrl: data.scorecardUrl,
        scorecardVerified: data.scorecardVerified,
      }
    });

      // Update Trovr IQ score after every new stat
      const { updatePlayerIQScore } = await import("@/lib/iqScore");
      await updatePlayerIQScore(effectiveUserId);

    revalidatePath("/dashboard/player");
    revalidatePath("/dashboard/player/stats");
    return { success: true, stat };
  } catch (error: any) {
    console.error("Error adding stat:", error);
    return { error: "Failed to add stat" };
  }
}

export async function addPlayerClip(data: any) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    // CHECK FREE LIMIT
    const { getUserSubscription, FREE_LIMITS } = await import("@/lib/subscription");
    const sub = await getUserSubscription(session.user.id);

    if (sub.isFree) {
      const clipCount = await prisma.performanceClip.count({
        where: { userId: session.user.id }
      });
      if (clipCount >= FREE_LIMITS.player.maxClips) {
        return {
          error: `You have reached the free plan limit of ${FREE_LIMITS.player.maxClips} clips. Upgrade to Pro for unlimited clips.`,
          upgradeRequired: true,
        };
      }
    }
    // ... rest of existing addPlayerClip code stays exactly the same

    if (!data.url) {
      return { error: "Video URL is missing. Please try uploading again." };
    }
    if (data.durationSeconds && data.durationSeconds > 30) {
      return { error: "Video must be 30 seconds or shorter." };
    }
    if (!data.title || data.title.trim() === "") {
      return { error: "Title is required." };
    }

    const effectiveUserId = await getEffectiveUserId(session.user.id, data.targetUserId);

    const { isPro } = await getUserSubscription(effectiveUserId);

    if (!isPro) {
      const count = await prisma.performanceClip.count({ where: { userId: effectiveUserId } });
      if (count >= FREE_LIMITS.player.maxClips) {
        return {
          error: `Free plan limit reached (${FREE_LIMITS.player.maxClips} clips). Upgrade to Pro for unlimited clips.`,
          upgradeRequired: true,
        };
      }
    }

    const clip = await prisma.performanceClip.create({
      data: {
        userId: effectiveUserId,
        url: data.url,
        title: data.title,
        description: data.description || "",
        tags: data.tags || "",
        durationSeconds: data.durationSeconds || null,
      }
    });

    revalidatePath("/dashboard/player");
    revalidatePath("/dashboard/player/clips");
    return { success: true, clip };
  } catch (error: any) {
    console.error("Error adding clip:", error);
    return { error: "Failed to save clip: " + error.message };
  }
}