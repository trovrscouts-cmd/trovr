import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { callGroq } from "@/lib/groqClient";
import { updatePlayerIQScore } from "@/lib/iqScore";

export const runtime = "nodejs";

// Meta webhook verification
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message || message.type !== "text") {
      return NextResponse.json({ received: true });
    }

    const fromPhone = message.from;
    const text = message.text.body;

    // Find user by phone
    const user = await prisma.user.findFirst({
      where: { whatsappNumber: fromPhone, whatsappVerified: true },
      select: { id: true, name: true, role: true }
    });

    if (!user) {
      await sendWhatsApp(fromPhone,
        "👋 Your number isn't connected to a Trovr account.\n\nGo to trovr.in → Settings → WhatsApp Bot to connect your number."
      );
      return NextResponse.json({ received: true });
    }

    if (user.role !== "PLAYER") {
      await sendWhatsApp(fromPhone, "This bot is only for players to log match stats.");
      return NextResponse.json({ received: true });
    }

    // Parse stat using Groq
    const prompt = `Extract cricket match statistics from this WhatsApp message and return ONLY valid JSON with no markdown, no explanation.

Message: "${text}"

Return this exact JSON:
{
  "isStatMessage": true or false,
  "matchType": "T20" or "ONE_DAY" or "MULTI_DAY" or null,
  "matchLevel": "CLUB" or "ZONAL" or "DISTRICT" or "UNIVERSITY" or "CORPORATE" or "STATE" or "NATIONAL" or "INTERNATIONAL" or "DIVISION_1" or "DIVISION_2" or "DIVISION_3" or "DIVISION_4" or "DIVISION_5" or null,
  "opponent": "team name" or null,
  "runsScored": number or null,
  "ballsFaced": number or null,
  "fours": number or null,
  "sixes": number or null,
  "wickets": number or null,
  "oversBowled": number or null,
  "runsConceded": number or null,
  "maidens": number or null,
  "catches": number or null,
  "stumpings": number or null,
  "rolePlayed": "BATTING" or "BOWLING" or "BOTH" or "WICKETKEEPER_BATTING" or null,
  "venue": "venue name" or null,
  "confidence": "HIGH" or "MEDIUM" or "LOW"
}`;

    const response = await callGroq(prompt, "You are a cricket statistics parser. Return only valid JSON.");

    if (!response) {
      await sendWhatsApp(fromPhone,
        "🤔 I couldn't understand that. Try:\n\n'Scored 67 runs off 45 balls vs Mumbai XI in T20'\n'Took 3 wickets in 4 overs vs Chennai CC'"
      );
      return NextResponse.json({ received: true });
    }

    let parsed: any;
    try {
      const clean = response.replace(/```json/gi, "").replace(/```/g, "").trim();
      parsed = JSON.parse(clean);
    } catch {
      await sendWhatsApp(fromPhone, "🤔 I couldn't parse that as a cricket stat. Please try again.");
      return NextResponse.json({ received: true });
    }

    if (!parsed.isStatMessage || parsed.confidence === "LOW") {
      await sendWhatsApp(fromPhone,
        "🤔 I couldn't understand that as a match stat.\n\nExamples:\n• 'Scored 45 runs vs Delhi XI T20'\n• 'Bowled 4 overs took 3 wickets gave 22 runs vs Chennai'\n• 'All rounder: 45 runs, 2 wickets vs Kolkata district match'"
      );
      return NextResponse.json({ received: true });
    }

    // Save stat (without scorecard — WhatsApp stats are unverified)
    const stat = await prisma.playerStat.create({
      data: {
        userId: user.id,
        date: new Date(),
        matchType: parsed.matchType || "T20",
        matchLevel: parsed.matchLevel || "CLUB",
        opponent: parsed.opponent || "Unknown Opponent",
        venue: parsed.venue || "Not specified",
        rolePlayed: parsed.rolePlayed || (parsed.runsScored ? "BATTING" : parsed.wickets ? "BOWLING" : "BATTING"),
        runsScored: parsed.runsScored,
        ballsFaced: parsed.ballsFaced,
        fours: parsed.fours,
        sixes: parsed.sixes,
        wickets: parsed.wickets,
        oversBowled: parsed.oversBowled,
        runsConceded: parsed.runsConceded,
        maidens: parsed.maidens,
        catches: parsed.catches,
        stumpings: parsed.stumpings,
        scorecardVerified: false,
      }
    });

    // Update IQ score
    const newIQ = await updatePlayerIQScore(user.id);

    // Build confirmation
    const statLines = [
      parsed.runsScored !== null ? `🏏 Runs: ${parsed.runsScored}${parsed.ballsFaced ? ` (${parsed.ballsFaced} balls)` : ""}` : null,
      parsed.wickets !== null ? `🎯 Wickets: ${parsed.wickets}${parsed.oversBowled ? ` in ${parsed.oversBowled} overs` : ""}` : null,
      parsed.catches ? `🙌 Catches: ${parsed.catches}` : null,
      parsed.stumpings ? `🧤 Stumpings: ${parsed.stumpings}` : null,
    ].filter(Boolean).join("\n");

    await sendWhatsApp(fromPhone,
      `✅ Match stat logged!\n\n${parsed.opponent ? `vs ${parsed.opponent}` : ""}${parsed.matchType ? ` (${parsed.matchType})` : ""}\n${statLines}\n\nYour Trovr IQ: ${Math.round(newIQ)}/100\n\n_Upload a scorecard on trovr.in to verify this stat and boost your IQ score._\ntrovr.in/dashboard/player/stats`
    );

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("WhatsApp webhook error:", error);
    return NextResponse.json({ received: true }); // Always 200 to Meta
  }
}

async function sendWhatsApp(to: string, text: string) {
  if (!process.env.WHATSAPP_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    console.log(`[WhatsApp Dev] To: ${to}\n${text}`);
    return;
  }

  await fetch(
    `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: text }
      })
    }
  );
}