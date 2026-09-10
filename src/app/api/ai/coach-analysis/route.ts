import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groqClient";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { playerId } = await req.json();

  // Verify this coach trains this player
  const coachProfile = await prisma.coachProfile.findUnique({ where: { userId: session.user.id } });
  if (!coachProfile) return NextResponse.json({ error: "Not a coach" }, { status: 403 });

  const isStudent = await prisma.coachStudent.findFirst({
    where: { coachId: coachProfile.id, playerId, status: "ACCEPTED" }
  });
  if (!isStudent) return NextResponse.json({ error: "Not your student" }, { status: 403 });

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
    `${new Date(s.date).toDateString()} vs ${s.opponent} (${s.matchType}): Runs=${s.runsScored ?? "-"}, Balls=${s.ballsFaced ?? "-"}, Wickets=${s.wickets ?? "-"}, Overs=${s.oversBowled ?? "-"}, Economy=${s.runsConceded && s.oversBowled ? (s.runsConceded / s.oversBowled).toFixed(2) : "-"}, Maidens=${s.maidens ?? "-"}`
  ).join("\n");

  const prompt = `Analyze the following match data for ${player.name}, a ${player.profile?.playerRole?.replace("_", " ") || "cricketer"} from ${player.profile?.state || "India"}.

Match data (last ${player.stats.length} matches):
${statsText}

Provide a detailed coaching analysis in this exact JSON format with no markdown, no code blocks, just raw JSON:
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
    {"drill": "drill name", "reason": "why this drill", "duration": "e.g. 20 mins daily"},
    {"drill": "drill name", "reason": "why", "duration": "time"}
  ],
  "focusForNextMatch": "one specific thing to work on",
  "scoutReadiness": "HIGH or MEDIUM or LOW",
  "scoutReadinessReason": "one sentence explanation"
}`;

  const response = await callGroq(
    prompt,
    "You are an expert cricket coach analyst. You analyze player statistics and provide structured coaching feedback. Always respond with valid JSON only.",
    1500
  );

  if (!response) {
    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
  }

  try {
    // Clean the response and extract JSON
    let cleanText = response.replace(/```json/gi, "").replace(/```/g, "").trim();
    const startIdx = cleanText.indexOf("{");
    const endIdx = cleanText.lastIndexOf("}");
    if (startIdx === -1 || endIdx === -1) {
      return NextResponse.json({ error: "Invalid analysis format received." }, { status: 500 });
    }
    cleanText = cleanText.substring(startIdx, endIdx + 1);
    const analysis = JSON.parse(cleanText);
    return NextResponse.json({ analysis });
  } catch {
    return NextResponse.json({ error: "Could not parse analysis. Please try again." }, { status: 500 });
  }
}