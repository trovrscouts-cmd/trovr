import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message } = await req.json();
    if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 });

    // 1. Fetch some database context (MVP approach: grab 20 players to feed to AI)
    const players = await prisma.user.findMany({
      where: { role: "PLAYER" },
      include: {
        profile: true,
        stats: true,
      },
      take: 20
    });

    const playersContext = players.map(p => {
      const bestStat = p.stats[0];
      return `Name: ${p.name} | Role: ${p.profile?.playerRole || "Unknown"} | City: ${p.profile?.city || "Unknown"} | Best Match: ${bestStat ? `${bestStat.runsScored} runs, ${bestStat.wickets} wkts` : "No stats"} | ProfileLink: /player/${p.id}`;
    }).join("\n");

    const prompt = `You are Trovr AI, a helpful Copilot for Cricket Scouts.
Here is the current database of players:
${playersContext}

The scout says: "${message}"

Respond directly to the scout based on the players provided. When mentioning a matching player, refer to them ONLY by name (e.g. "Rohan Sharma looks like a strong match") — NEVER mention their internal ID or database ID in your response. If you want to direct the scout to view a profile, say "You can find them on the Discover page" rather than including any ID or link. Be concise, professional, and do not use markdown formatting.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    // Log AI usage
    await prisma.aiUsageLog.create({
      data: { userId: session.user.id, feature: "scout_assistant", tokensUsed: 0 }
    });

    return NextResponse.json({ reply: response.text });
  } catch (error) {
    console.error("Gemini Assistant Error:", error);
    return NextResponse.json({ error: "Failed to generate reply" }, { status: 500 });
  }
}
