import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { callGeminiVision } from "@/lib/geminiClient";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        verified: false,
        reason: "AI verification is not configured. Please contact support."
      });
    }

    const { scorecardUrls, playerName, stats } = await req.json();
    const urls: string[] = scorecardUrls || [];

    if (urls.length === 0) {
      return NextResponse.json({
        verified: false,
        reason: "No scorecard images provided."
      });
    }

    // Fetch and convert all images to base64
    const imageParts: { mimeType: string; data: string }[] = [];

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
        if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(mimeType)) {
          mimeType = "image/jpeg";
        }

        imageParts.push({ mimeType, data: base64 });
      } catch (e) {
        console.error("Failed to fetch image:", e);
        continue;
      }
    }

    if (imageParts.length === 0) {
      return NextResponse.json({
        verified: false,
        reason: "Could not load the uploaded images. Please try again."
      });
    }

    // Build stats summary for the prompt
    const statsLines = Object.entries(stats || {})
      .filter(([k, v]) => v !== undefined && v !== null && v !== "" && !["targetUserId", "scorecardUrl", "scorecardUrls"].includes(k))
      .map(([k, v]) => `${k}: ${v}`)
      .join(", ");

    const prompt = `You are verifying cricket scorecard images for the Trovr platform.

Player name to find: "${playerName}"
Stats entered by player: ${statsLines}

Look at all the provided scorecard images and answer:
1. Is at least one image a real cricket scorecard? YES or NO
2. Is "${playerName}" visible anywhere in the images? YES, NO, or CANNOT_DETERMINE
3. Do the key stats (runs, wickets) roughly match what is shown? YES or NO (allow ±3 tolerance)
4. Overall confidence: HIGH, MEDIUM, or LOW

Respond ONLY with this exact JSON, nothing else:
{"isCricketScorecard":true,"playerFound":true,"statsMatch":true,"confidence":"HIGH","mismatchedFields":[],"reason":"Scorecard verified successfully"}`;

    const responseText = await callGeminiVision(prompt, imageParts);

    if (!responseText) {
      return NextResponse.json({
        verified: false,
        reason: "AI verification failed. Please try again."
      });
    }

    // Parse JSON from response
    let verification: any;
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*?\}/);
      if (!jsonMatch) throw new Error("No JSON found");
      verification = JSON.parse(jsonMatch[0]);
    } catch {
      // If Gemini returned text instead of JSON, check for obvious positives
      const text = responseText.toLowerCase();
      if (text.includes("yes") && text.includes("verified")) {
        return NextResponse.json({ verified: true, reason: "Scorecard verified." });
      }
      return NextResponse.json({
        verified: false,
        reason: "Could not analyse the scorecard clearly. Please upload a clearer photo."
      });
    }

    if (!verification.isCricketScorecard) {
      return NextResponse.json({
        verified: false,
        reason: "The uploaded image does not appear to be a cricket scorecard."
      });
    }

    if (verification.playerFound === false) {
      return NextResponse.json({
        verified: false,
        reason: `Your name "${playerName}" was not found on the scorecard. Make sure your profile name matches exactly.`
      });
    }

    if (!verification.statsMatch) {
      const mismatched = verification.mismatchedFields?.join(", ") || "some fields";
      return NextResponse.json({
        verified: false,
        reason: `Stats don't match the scorecard (${mismatched}). Please check your entries.`
      });
    }

    if (verification.confidence === "LOW") {
      return NextResponse.json({
        verified: false,
        reason: "Images are unclear. Please upload well-lit, clear photos of the scorecard."
      });
    }

    return NextResponse.json({
      verified: true,
      reason: verification.reason || "Scorecard verified successfully."
    });

  } catch (error: any) {
    console.error("Verify scorecard error:", error);
    return NextResponse.json({
      verified: false,
      reason: "Verification failed. Please try again."
    }, { status: 500 });
  }
}