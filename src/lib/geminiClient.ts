import { GoogleGenAI } from "@google/genai";

export async function callGeminiVision(
  prompt: string,
  imageParts: { mimeType: string; data: string }[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const contents = [
      ...imageParts.map(img => ({
        inlineData: { mimeType: img.mimeType, data: img.data }
      })),
      { text: prompt }
    ];

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash",
      contents: [{ role: "user", parts: contents }],
    });

    return response.text ?? null;
  } catch (error: any) {
    console.error("Gemini Vision error:", error?.message || error);
    return null;
  }
}