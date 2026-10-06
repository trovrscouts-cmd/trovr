"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Send, Bot, User, Loader2, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const STORAGE_KEY = "scout_ai_message_count";
const STORAGE_DATE_KEY = "scout_ai_message_date";

export default function ScoutChatClient({
  isPro = false,
  dailyMessageLimit = 10,
}: {
  isPro?: boolean;
  dailyMessageLimit?: number;
}) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm Trovr AI. I can help you find specific players based on the database. What are you looking for today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messageCount, setMessageCount] = useState(0);

  // Load message count from localStorage (resets daily)
  useEffect(() => {
    if (isPro) return;
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem(STORAGE_DATE_KEY);
    const storedCount = parseInt(localStorage.getItem(STORAGE_KEY) || "0");

    if (storedDate === today) {
      setMessageCount(storedCount);
    } else {
      // New day — reset count
      localStorage.setItem(STORAGE_DATE_KEY, today);
      localStorage.setItem(STORAGE_KEY, "0");
      setMessageCount(0);
    }
  }, [isPro]);

  const isAtLimit = !isPro && messageCount >= dailyMessageLimit;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || isAtLimit) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    // Increment count for free users
    if (!isPro) {
      const newCount = messageCount + 1;
      setMessageCount(newCount);
      localStorage.setItem(STORAGE_KEY, newCount.toString());
    }

    try {
      const res = await fetch("/api/ai/scout-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await res.json();
      if (!res.ok) {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: `Error: ${data.error || "Could not process request."} ${data.debug ? `(Debug: ${data.debug})` : ""}`
        }]);
      } else {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: data.reply || "Sorry, I couldn't process that. Please try again."
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Something went wrong. Please try again."
      }]);
    }

    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-160px)]">
      {/* Usage banner for free users */}
      {!isPro && (
        <div className={`rounded-xl p-3 flex items-center justify-between border flex-shrink-0 ${
          isAtLimit
            ? "bg-red-500/10 border-red-500/30"
            : messageCount >= dailyMessageLimit - 3
            ? "bg-[#FF6B1A]/10 border-[#FF6B1A]/30"
            : "bg-[#152018] border-[#1E3320]"
        }`}>
          <div>
            <p className={`text-sm font-bold ${isAtLimit ? "text-red-400" : "text-white"}`}>
              {isAtLimit
                ? "Daily message limit reached"
                : `${messageCount} / ${dailyMessageLimit} messages used today`}
            </p>
            <p className="text-xs text-[#8B949E] mt-0.5">
              {isAtLimit
                ? "Upgrade to Pro for unlimited AI assistant"
                : "Resets at midnight · Pro gets unlimited messages"}
            </p>
          </div>
          {(isAtLimit || messageCount >= dailyMessageLimit - 3) && (
            <Link
              href="/pricing"
              className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg whitespace-nowrap"
            >
              Upgrade →
            </Link>
          )}
        </div>
      )}

      {/* Chat messages */}
      <Card className="flex-1 overflow-hidden">
        <CardContent className="p-0 h-full flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-[#FF6B1A]/20 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-[#FF6B1A]" />
                  </div>
                )}
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#FF6B1A] text-white rounded-br-sm"
                    : "bg-[#152018] text-[#C8D5C9] border border-[#1E3320] rounded-bl-sm"
                }`}>
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-[#1A5C38] flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-[#FF6B1A]/20 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-[#FF6B1A]" />
                </div>
                <div className="bg-[#152018] border border-[#1E3320] rounded-2xl rounded-bl-sm px-4 py-3">
                  <Loader2 className="w-4 h-4 animate-spin text-[#8B949E]" />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-[#1E3320]">
            {isAtLimit ? (
              <div className="flex items-center gap-3 p-3 bg-[#FF6B1A]/10 rounded-xl border border-[#FF6B1A]/30">
                <Zap className="w-4 h-4 text-[#FF6B1A] flex-shrink-0" />
                <p className="text-[#8B949E] text-sm flex-1">Daily limit reached. Upgrade for unlimited messages.</p>
                <Link href="/pricing" className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg whitespace-nowrap">
                  Upgrade →
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSend} className="flex gap-2">
                <Input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={isPro ? "Ask anything about players..." : `Ask a question (${dailyMessageLimit - messageCount} remaining today)...`}
                  className="flex-1 bg-[#0D1F0F] border-[#1E3320]"
                  disabled={loading}
                />
                <Button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="bg-[#FF6B1A] hover:bg-[#FF6B1A]/90"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </form>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}