import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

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
    return NextResponse.json({ error: "Not enough data" });
  }

  const statsText = player.stats.map(s =>
    `${new Date(s.date).toDateString()} vs ${s.opponent} (${s.matchType}): Runs=${s.runsScored ?? "-"}, Balls=${s.ballsFaced ?? "-"}, Wickets=${s.wickets ?? "-"}, Overs=${s.oversBowled ?? "-"}, Economy=${s.runsConceded && s.oversBowled ? (s.runsConceded / s.oversBowled).toFixed(2) : "-"}, Maidens=${s.maidens ?? "-"}`
  ).join("\n");

  const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

  const prompt = `You are an expert cricket coach analyst. Analyze the following match data for ${player.name}, a ${player.profile?.playerRole?.replace("_", " ") || "cricketer"} from ${player.profile?.state || "India"}.

Match data (last ${player.stats.length} matches):
${statsText}

Provide a detailed coaching analysis in this exact JSON format:
{
  "overallRating": "EXCELLENT/GOOD/DEVELOPING/NEEDS_WORK",
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "trends": {
    "batting": "improving/declining/stable or N/A",
    "bowling": "improving/declining/stable or N/A",
    "overall": "improving/declining/stable"
  },
  "recommendedDrills": [
    {"drill": "drill name", "reason": "why this drill", "duration": "e.g. 20 mins daily"},
    {"drill": "drill name", "reason": "why", "duration": "..."}
  ],
  "focusForNextMatch": "one specific thing to work on",
  "scoutReadiness": "HIGH/MEDIUM/LOW",
  "scoutReadinessReason": "why"
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  
  if (!jsonMatch) return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  
  const analysis = JSON.parse(jsonMatch[0]);
  return NextResponse.json({ analysis });
}
