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

    const { message } = await req.json();
    if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 });

    // Fetch players with their stats for context
    const players = await prisma.user.findMany({
      where: { role: "PLAYER" },
      include: {
        profile: true,
        stats: { orderBy: { date: "desc" }, take: 3 },
      },
      take: 30
    });

    const playersContext = players.map(p => {
      const recentStats = p.stats;
      const totalRuns = recentStats.reduce((s, st) => s + (st.runsScored || 0), 0);
      const totalWickets = recentStats.reduce((s, st) => s + (st.wickets || 0), 0);
      return `Name: ${p.name} | Role: ${p.profile?.playerRole?.replace("_", " ") || "Unknown"} | Location: ${p.profile?.city || "Unknown"}, ${p.profile?.state || "Unknown"} | Age group: ${p.profile?.dob ? `${new Date().getFullYear() - new Date(p.profile.dob).getFullYear()} years` : "Unknown"} | Recent: ${totalRuns} runs, ${totalWickets} wickets in ${recentStats.length} matches | Bowling style: ${p.profile?.bowlingStyle || "N/A"} | Batting style: ${p.profile?.battingStyle || "N/A"} | Speed: ${p.profile?.bowlingSpeedKmh ? `${p.profile.bowlingSpeedKmh} km/h` : "N/A"}`;
    }).join("\n");

    const prompt = `The scout asks: "${message}"

Here is the current player database on Trovr:
${playersContext}

Answer the scout's question based on this data. Refer to players by name only — never mention IDs. If recommending players, mention their key stats and location. If no players match, say so honestly. Be concise and professional. No markdown.`;

    const reply = await callGroq(
      prompt,
      "You are Trovr AI, an expert cricket talent scout assistant. You help scouts find the right players from the Trovr database. Always refer to players by name only, never by ID. Be specific and data-driven."
    );

    if (!reply) {
      return NextResponse.json({ error: "Failed to generate reply. Please try again." }, { status: 500 });
    }

    // Log AI usage
    await prisma.aiUsageLog.create({
      data: { userId: session.user.id, feature: "scout_assistant", tokensUsed: 0 }
    });

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Scout Assistant Error:", error);
    return NextResponse.json({ error: "Failed to generate reply" }, { status: 500 });
  }
}