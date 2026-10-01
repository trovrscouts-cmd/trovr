import Groq from "groq-sdk";

export async function callGroq(
  prompt: string,
  systemPrompt: string = "You are a helpful cricket analytics assistant.",
  maxTokens: number = 1000
): Promise<string | null> {
  // Create client inside function — not at module level
  // This prevents crash if env var is missing at build time
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not set");
    return null;
  }

  const groq = new Groq({ apiKey });

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ],
      model: "llama-3.3-70b-versatile",
      max_tokens: maxTokens,
      temperature: 0.3,
    });

    return completion.choices[0]?.message?.content || null;
  } catch (error: any) {
    console.error("Groq API error:", error?.message || error);
    return null;
  }
}