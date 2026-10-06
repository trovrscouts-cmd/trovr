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
    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Step 1: Test Groq directly with a simple prompt first
    const testReply = await callGroq(
      "Say only the word: WORKING",
      "You are a test assistant.",
      10
    );

    if (!testReply) {
      return NextResponse.json({
        error: "AI service unavailable. The Groq API key may be invalid or the service is down.",
        debug: "callGroq returned null"
      }, { status: 503 });
    }

    // Step 2: Fetch players
    let players: any[] = [];
    try {
      players = await prisma.user.findMany({
        where: { role: "PLAYER" },
        select: {
          id: true,
          name: true,
          profile: {
            select: {
              playerRole: true,
              city: true,
              state: true,
              battingStyle: true,
              bowlingStyle: true,
              bowlingSpeedKmh: true,
            }
          },
          stats: {
            orderBy: { date: "desc" },
            take: 3,
            select: {
              runsScored: true,
              wickets: true,
              matchType: true,
            }
          },
        },
        take: 30,
      });
    } catch (dbError: any) {
      console.error("DB error in scout assistant:", dbError);
      return NextResponse.json({
        error: "Database error. Please try again.",
        debug: dbError.message
      }, { status: 500 });
    }

    // Step 3: Build context
    const playersContext = players.length > 0
      ? players.map(p => {
          const totalRuns = p.stats.reduce((s: number, st: any) => s + (st.runsScored || 0), 0);
          const totalWickets = p.stats.reduce((s: number, st: any) => s + (st.wickets || 0), 0);
          return `Name: ${p.name} | Role: ${p.profile?.playerRole?.replace("_", " ") || "Unknown"} | Location: ${p.profile?.city || "Unknown"}, ${p.profile?.state || "Unknown"} | Recent: ${totalRuns} runs, ${totalWickets} wickets in ${p.stats.length} matches`;
        }).join("\n")
      : "No players registered yet.";

    // Step 4: Call Groq with full prompt
    const prompt = `The scout asks: "${message}"

Player database:
${playersContext}

Answer based on this data. Refer to players by name only. Be concise and professional.`;

    const reply = await callGroq(
      prompt,
      "You are Trovr AI, an expert cricket talent scout assistant. Help scouts find players from the Trovr database. Always refer to players by name only, never by ID."
    );

    if (!reply) {
      return NextResponse.json({
        error: "AI failed to generate a reply. Please try again."
      }, { status: 500 });
    }

    // Log usage
    try {
      await prisma.aiUsageLog.create({
        data: { userId: session.user.id, feature: "scout_assistant", tokensUsed: 0 }
      });
    } catch (e) {
      // Non-critical
    }

    return NextResponse.json({ reply });

  } catch (error: any) {
    console.error("Scout Assistant top-level error:", error);
    return NextResponse.json({
      error: "An error occurred. Please try again.",
      debug: error?.message || String(error)
    }, { status: 500 });
  }
}