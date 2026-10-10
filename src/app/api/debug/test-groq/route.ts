import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GROQ_API_KEY not set" });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: "Say HELLO" }],
        max_tokens: 10,
      }),
    });

    const statusCode = response.status;
    const responseText = await response.text();

    return NextResponse.json({
      statusCode,
      responseText,
      keyPrefix: apiKey.substring(0, 12),
      success: response.ok,
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      type: error.constructor.name,
    });
  }
}