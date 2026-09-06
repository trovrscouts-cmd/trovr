import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ verified: false, reason: "AI verification is not configured." });
    }

    const { scorecardUrls, playerName, stats } = await req.json();
    const urls: string[] = scorecardUrls || [];

    if (urls.length === 0) {
      return NextResponse.json({ verified: false, reason: "No scorecard images provided." });
    }

    // Fetch and convert all images to base64
    const imageParts = [];
    for (const url of urls.slice(0, 5)) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        const imageResponse = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);
        if (!imageResponse.ok) continue;
        const buffer = await imageResponse.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        let mimeType = imageResponse.headers.get("content-type") || "image/jpeg";
        if (!["image/jpeg","image/jpg","image/png","image/webp"].includes(mimeType)) mimeType = "image/jpeg";
        imageParts.push({ inlineData: { mimeType, data: base64 } });
      } catch {
        continue;
      }
    }

    if (imageParts.length === 0) {
      return NextResponse.json({ verified: false, reason: "Could not load the uploaded images. Please try again." });
    }

    const statsLines = Object.entries(stats)
      .filter(([k, v]) => v !== undefined && v !== null && !["targetUserId"].includes(k))
      .map(([k, v]) => `${k}: ${v}`).join("\n");

    const prompt = `You are verifying cricket scorecard images for the Trovr platform. You may receive multiple images (e.g. different innings or pages of the same scorecard).

Player name to find: "${playerName}"
Stats entered:
${statsLines}

Across all images provided, answer:
1. Is at least one image a real cricket scorecard? YES/NO
2. Is "${playerName}" visible anywhere across the images? YES/NO/CANNOT_DETERMINE
3. Do the stats roughly match (minor variations of 1-2 acceptable)? YES/NO

Important Rules:
- CRITICAL: For dismissal types (like innings1Dismissal), if the user entered "Bowled" and the scorecard says "b [Name]" or just "b", this is a PERFECT MATCH. Do not flag it. If they enter "Caught" and it says "c [Name]", it's a match.
- CRITICAL: Ignore mismatches for \`matchType\`, \`venue\`, or \`date\` unless they are egregiously wrong, as scorecards often omit this info or users make minor mistakes (e.g. selecting T20 for a T10 match). Do NOT flag \`matchType\` in \`mismatchedFields\`.
- Only flag numerical stats (runs, balls, wickets) if they are completely different.
- Confidence: HIGH/MEDIUM/LOW

Respond ONLY with JSON:
{"isCricketScorecard":true,"playerFound":true,"statsMatch":true,"confidence":"HIGH","mismatchedFields":[],"reason":"..."}`;

    try {
      const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent([prompt, ...imageParts]);
      const responseText = result.response.text() || "";
      let cleanText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const startIdx = cleanText.indexOf('{');
      const endIdx = cleanText.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1) {
        cleanText = cleanText.substring(startIdx, endIdx + 1);
      }
      
      const verification = JSON.parse(cleanText);

      if (!verification.isCricketScorecard) {
        return NextResponse.json({ verified: false, reason: "None of the uploaded images appear to be a cricket scorecard." });
      }
      if (verification.playerFound === false) {
        return NextResponse.json({ verified: false, reason: `Your name "${playerName}" was not found. Make sure your profile name matches the scorecard.` });
      }
      if (!verification.statsMatch) {
        return NextResponse.json({ verified: false, reason: `Stats don't match the scorecard (${verification.mismatchedFields?.join(", ") || "some fields"}).` });
      }
      if (verification.confidence === "LOW") {
        return NextResponse.json({ verified: false, reason: "Images are unclear. Please upload clearer, well-lit photos." });
      }

      return NextResponse.json({ verified: true, reason: "Scorecard verified successfully." });
    } catch (aiError) {
      console.error("Gemini error:", aiError);
      return NextResponse.json({ verified: false, reason: "AI verification error. Please try again." });
    }
  } catch (error) {
    console.error("Verify scorecard error:", error);
    return NextResponse.json({ verified: false, reason: "Verification failed. Please try again." });
  }
}
