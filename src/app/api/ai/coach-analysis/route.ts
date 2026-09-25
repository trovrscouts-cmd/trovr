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
      return NextResponse.json({ error: "AI service not configured." }, { status: 503 });
    }

    const { playerId } = await req.json();
    if (!playerId) {
      return NextResponse.json({ error: "Player ID required" }, { status: 400 });
    }

    // Verify coach-student relationship
    const coachProfile = await prisma.coachProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!coachProfile) {
      return NextResponse.json({ error: "Coach profile not found" }, { status: 404 });
    }

    const isStudent = await prisma.coachStudent.findFirst({
      where: { coachId: coachProfile.id, playerId, status: "ACCEPTED" }
    });

    if (!isStudent) {
      return NextResponse.json({ error: "This player is not your student" }, { status: 403 });
    }

    const player = await prisma.user.findUnique({
      where: { id: playerId },
      include: {
        profile: true,
        stats: { orderBy: { date: "desc" }, take: 15 }
      }
    });

    if (!player || player.stats.length === 0) {
      return NextResponse.json({ error: "Not enough match data for this player yet." });
    }

    const statsText = player.stats.map(s =>
      `${new Date(s.date).toDateString()} vs ${s.opponent} (${s.matchType}): Runs=${s.runsScored ?? "-"}, Balls=${s.ballsFaced ?? "-"}, Wickets=${s.wickets ?? "-"}, Overs=${s.oversBowled ?? "-"}, Economy=${s.runsConceded && s.oversBowled ? (s.runsConceded / parseFloat(s.oversBowled.toString())).toFixed(2) : "-"}, Maidens=${s.maidens ?? "-"}`
    ).join("\n");

    const prompt = `Analyze match data for ${player.name}, a ${player.profile?.playerRole?.replace("_", " ") || "cricketer"} from ${player.profile?.state || "India"}.

Match data (last ${player.stats.length} matches):
${statsText}

Provide coaching analysis as JSON only, no markdown, no explanation:
{
  "overallRating": "EXCELLENT or GOOD or DEVELOPING or NEEDS_WORK",
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "trends": {
    "batting": "improving or declining or stable or N/A",
    "bowling": "improving or declining or stable or N/A",
    "overall": "improving or declining or stable"
  },
  "recommendedDrills": [
    {"drill": "drill name", "reason": "why this drill", "duration": "e.g. 20 mins daily"}
  ],
  "focusForNextMatch": "one specific thing to work on",
  "scoutReadiness": "HIGH or MEDIUM or LOW",
  "scoutReadinessReason": "one sentence explanation"
}`;

    const response = await callGroq(
      prompt,
      "You are an expert cricket coach analyst. Analyze player statistics and provide structured coaching feedback. Respond with valid JSON only.",
      1500
    );

    if (!response) {
      return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
    }

    try {
      const clean = response.replace(/```json/gi, "").replace(/```/g, "").trim();
      const startIdx = clean.indexOf("{");
      const endIdx = clean.lastIndexOf("}");
      if (startIdx === -1 || endIdx === -1) {
        return NextResponse.json({ error: "Invalid analysis format. Please try again." }, { status: 500 });
      }
      const analysis = JSON.parse(clean.substring(startIdx, endIdx + 1));

      try {
        await prisma.aiUsageLog.create({
          data: { userId: session.user.id, feature: "coach_analysis", tokensUsed: 0 }
        });
      } catch (e) {
        console.error("Failed to log AI usage:", e);
      }

      return NextResponse.json({ analysis });
    } catch {
      return NextResponse.json({ error: "Could not parse analysis. Please try again." }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Coach analysis error:", error);
    return NextResponse.json({ error: "An error occurred. Please try again." }, { status: 500 });
  }
}