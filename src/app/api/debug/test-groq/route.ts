import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || "gemini-3.5-flash";

  if (!apiKey) {
    return NextResponse.json({ error: "GROQ_API_KEY not set" });
  }

  // Test Groq
  let groqResult: any = {};
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Say HELLO" }],
        max_tokens: 10,
      }),
    });

    const statusCode = response.status;
    const responseText = await response.text();
    groqResult = { statusCode, responseText, model, success: response.ok };
  } catch (error: any) {
    groqResult = { error: error.message, model };
  }

  // Test Gemini
  let geminiResult: any = {};
  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: geminiKey! });
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents: [{ role: "user", parts: [{ text: "Say HELLO" }] }],
    });
    geminiResult = { success: true, response: response.text, model: geminiModel };
  } catch (error: any) {
    geminiResult = { error: error.message, model: geminiModel };
  }

  return NextResponse.json({
    groq: groqResult,
    gemini: geminiResult,
    env: {
      GROQ_MODEL: model,
      GEMINI_MODEL: geminiModel,
      GROQ_KEY_PREFIX: apiKey?.substring(0, 12),
      GEMINI_KEY_PREFIX: geminiKey?.substring(0, 8),
    }
  });
}