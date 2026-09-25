import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groqClient";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "AI service not configured. Please contact support." }, { status: 503 });
    }

    const { message } = await req.json();
    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const players = await prisma.user.findMany({
      where: { role: "PLAYER" },
      include: {
        profile: true,
        stats: { orderBy: { date: "desc" }, take: 3 },
      },
      take: 30,
    });

    const playersContext = players.map(p => {
      const recentStats = p.stats;
      const totalRuns = recentStats.reduce((s, st) => s + (st.runsScored || 0), 0);
      const totalWickets = recentStats.reduce((s, st) => s + (st.wickets || 0), 0);
      return `Name: ${p.name} | Role: ${p.profile?.playerRole?.replace("_", " ") || "Unknown"} | Location: ${p.profile?.city || "Unknown"}, ${p.profile?.state || "Unknown"} | Recent: ${totalRuns} runs, ${totalWickets} wickets in ${recentStats.length} matches | Bowling: ${p.profile?.bowlingStyle || "N/A"} | Batting: ${p.profile?.battingStyle || "N/A"} | Speed: ${p.profile?.bowlingSpeedKmh ? `${p.profile.bowlingSpeedKmh} km/h` : "N/A"}`;
    }).join("\n");

    const prompt = `The scout asks: "${message}"

Here is the current player database on Trovr:
${playersContext || "No players registered yet."}

Answer the scout's question based on this data. Refer to players by name only — never mention IDs. If recommending players mention their key stats and location. If no players match say so honestly. Be concise and professional.`;

    const reply = await callGroq(
      prompt,
      "You are Trovr AI, an expert cricket talent scout assistant. Help scouts find the right players from the Trovr database. Always refer to players by name only, never by ID. Be specific and data-driven."
    );

    if (!reply) {
      return NextResponse.json({ error: "AI failed to generate a reply. Please try again." }, { status: 500 });
    }

    // Log usage — wrapped in try/catch so it never kills the response
    try {
      await prisma.aiUsageLog.create({
        data: { userId: session.user.id, feature: "scout_assistant", tokensUsed: 0 }
      });
    } catch (e) {
      console.error("Failed to log AI usage:", e);
    }

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Scout Assistant Error:", error);
    return NextResponse.json({ error: "An error occurred. Please try again." }, { status: 500 });
  }
}