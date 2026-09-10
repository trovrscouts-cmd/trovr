import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function callGroq(
  prompt: string,
  systemPrompt: string = "You are a helpful cricket analytics assistant.",
  maxTokens: number = 1000
): Promise<string | null> {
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