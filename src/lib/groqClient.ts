export async function callGroq(
  prompt: string,
  systemPrompt: string = "You are a helpful cricket analytics assistant.",
  maxTokens: number = 1000
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not set");
    return null;
  }

  try {
    // Use fetch directly instead of SDK — avoids any SDK version issues
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        max_tokens: maxTokens,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Groq API error ${response.status}:`, errorText);
      return null;
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message;
    // Some models return content in reasoning field
    return message?.content || message?.reasoning || null;

  } catch (error: any) {
    console.error("Groq fetch error:", error?.message || error);
    return null;
  }
}