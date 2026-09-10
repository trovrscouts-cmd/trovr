import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groqClient";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const stats = await prisma.playerStat.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 10,
  });

  if (stats.length < 3) return NextResponse.json({ insight: null });

  const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } });

  // Log AI usage
  await prisma.aiUsageLog.create({
    data: { userId: session.user.id, feature: "player_insight", tokensUsed: 0 }
  });

  const statsText = stats.map(s =>
    `Date: ${s.date.toDateString()}, Format: ${s.matchType}, Opponent: ${s.opponent}, Runs: ${s.runsScored ?? "-"}, Balls: ${s.ballsFaced ?? "-"}, Wickets: ${s.wickets ?? "-"}, Overs: ${s.oversBowled ?? "-"}, Runs conceded: ${s.runsConceded ?? "-"}, Maidens: ${s.maidens ?? "-"}`
  ).join("\n");

  const prompt = `This player is a ${profile?.playerRole || "cricketer"} from ${profile?.state || "India"}. Here are their last ${stats.length} match performances:

${statsText}

Write a 2-3 sentence encouraging, specific, data-driven insight about their performance. Mention actual numbers from their stats. End with one concrete suggestion to attract scouts. Do not use markdown or bullet points. Write in plain text only.`;

  const insight = await callGroq(prompt, "You are an expert cricket performance analyst who gives encouraging, specific, data-driven feedback to young cricketers in India.");

  if (!insight) {
    return NextResponse.json({ error: "Failed to generate insight. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ insight });
}