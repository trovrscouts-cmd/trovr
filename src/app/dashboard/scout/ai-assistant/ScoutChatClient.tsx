"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Send, Bot, User, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ScoutChatClient() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm Trovr AI. I can help you find specific players based on the database. What are you looking for today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/scout-assistant", {
        method: "POST",
        body: JSON.stringify({ message: userMessage })
      });
      
      const data = await res.json();
      if (data.reply) {
        setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't process that request." }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "Error connecting to AI." }]);
    }
    
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto h-[calc(100vh-120px)]">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-accent" /> Trovr AI Copilot
        </h1>
        <p className="text-muted-foreground">Your intelligent assistant for talent discovery.</p>
      </div>

      <Card className="flex-1 flex flex-col border-border bg-card/50 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
        
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                msg.role === 'user' ? 'bg-muted border border-border text-white' : 'bg-accent/20 text-accent'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === 'user' ? 'bg-primary/50 text-white rounded-tr-sm border border-primary' : 'bg-muted/50 text-foreground rounded-tl-sm border border-border'
              }`}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4" />
              </div>
              <div className="max-w-[80%] rounded-2xl p-4 bg-muted/50 text-foreground rounded-tl-sm border border-border flex items-center">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
        </CardContent>

        <div className="p-4 border-t border-border bg-card relative z-10">
          <form className="flex gap-2" onSubmit={handleSend}>
            <Input 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask Trovr AI to find players e.g. 'find me a left-arm spinner from Mumbai'" 
              className="flex-1 bg-background"
              disabled={loading}
            />
            <Button disabled={loading || !input.trim()} className="bg-accent text-accent-foreground font-bold">
              <Send className="w-4 h-4 mr-2" /> Send
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
