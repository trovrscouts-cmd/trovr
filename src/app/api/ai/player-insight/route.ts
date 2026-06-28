import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const stats = await prisma.playerStat.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 10,
  });

  if (stats.length < 3) return NextResponse.json({ insight: null });

  // Log AI usage
  await prisma.aiUsageLog.create({
    data: { userId: session.user.id, feature: "player_insight", tokensUsed: 0 }
  });

  const statsText = stats.map(s =>
    `Date: ${s.date.toDateString()}, Type: ${s.matchType}, Opponent: ${s.opponent}, Runs: ${s.runsScored ?? "-"}, Wickets: ${s.wickets ?? "-"}, Overs: ${s.oversBowled ?? "-"}, Runs conceded: ${s.runsConceded ?? "-"}`
  ).join("\n");

  const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } });

  const prompt = `You are a cricket performance analyst. This player is a ${profile?.playerRole || "cricketer"} from ${profile?.state || "India"}. Here are their last ${stats.length} match performances:\n\n${statsText}\n\nWrite a 2-3 sentence encouraging, specific, data-driven insight. Mention actual numbers from their stats. End with one concrete suggestion to attract scouts. Do not use markdown.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return NextResponse.json({ insight: response.text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: "Failed to generate insight" }, { status: 500 });
  }
}
