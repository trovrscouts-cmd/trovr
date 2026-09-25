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

    const [stats, profile] = await Promise.all([
      prisma.playerStat.findMany({
        where: { userId: session.user.id },
        orderBy: { date: "desc" },
        take: 10,
      }),
      prisma.profile.findUnique({ where: { userId: session.user.id } })
    ]);

    if (stats.length < 3) {
      return NextResponse.json({ error: "Log at least 3 matches to get AI insights." });
    }

    const statsText = stats.map(s =>
      `${s.date.toDateString()} vs ${s.opponent} (${s.matchType}): Runs=${s.runsScored ?? "-"}, Balls=${s.ballsFaced ?? "-"}, Wickets=${s.wickets ?? "-"}, Overs=${s.oversBowled ?? "-"}, Economy=${s.runsConceded && s.oversBowled ? (s.runsConceded / parseFloat(s.oversBowled.toString())).toFixed(2) : "-"}`
    ).join("\n");

    const prompt = `This player is a ${profile?.playerRole || "cricketer"} from ${profile?.state || "India"}.

Last ${stats.length} matches:
${statsText}

Write 2-3 sentences of encouraging, specific, data-driven insight about their performance. Mention actual numbers. End with one concrete suggestion to attract scouts. Plain text only, no markdown.`;

    const insight = await callGroq(
      prompt,
      "You are an expert cricket performance analyst giving encouraging, specific feedback to young cricketers in India."
    );

    if (!insight) {
      return NextResponse.json({ error: "AI analysis failed. Please try again." }, { status: 500 });
    }

    try {
      await prisma.aiUsageLog.create({
        data: { userId: session.user.id, feature: "player_insight", tokensUsed: 0 }
      });
    } catch (e) {
      console.error("Failed to log AI usage:", e);
    }

    return NextResponse.json({ insight });
  } catch (error: any) {
    console.error("Player insight error:", error);
    return NextResponse.json({ error: "An error occurred. Please try again." }, { status: 500 });
  }
}