"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AiInsightCard({ hasEnoughStats }: { hasEnoughStats: boolean }) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsight = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/player-insight", { method: "POST" });
      const data = await res.json();
      setInsight(data.insight);
    } catch (e) {
      console.error(e);
      setInsight("Unable to generate insight at this moment.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (hasEnoughStats) fetchInsight();
  }, [hasEnoughStats]);

  if (!hasEnoughStats) return (
    <Card className="border-accent border-2 bg-accent/5">
      <CardContent className="p-6 space-y-4">
        <p className="text-muted-foreground">Log 3 or more matches and we'll generate your first AI insight.</p>
        <Link href="/dashboard/player/stats">
          <Button variant="secondary" className="w-auto">
            Go to Stats
          </Button>
        </Link>
      </CardContent>
    </Card>
  );

  return (
    <Card className="border-accent border-2 bg-accent/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-accent"></div>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg text-white">
          <Sparkles className="w-5 h-5 text-accent" /> AI Performance Insight
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Analysing your recent performances...
          </div>
        ) : (
          <div>
            <p className="text-muted-foreground leading-relaxed">{insight}</p>
            <button onClick={fetchInsight} className="text-xs text-accent mt-3 hover:underline">Refresh insight</button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
