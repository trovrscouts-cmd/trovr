"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Brain } from "lucide-react";

export default function CoachAnalysisClient({ playerId }: { playerId: string }) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/coach-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId })
      });
      const data = await res.json();
      if (data.analysis) {
        setAnalysis(data.analysis);
      } else {
        alert(data.error || "Analysis failed");
      }
    } catch (e) {
      console.error(e);
      alert("Error generating analysis");
    }
    setLoading(false);
  };

  if (!analysis) {
    return (
      <Button onClick={handleAnalyze} disabled={loading} className="w-full gap-2 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
        {loading ? "Analyzing..." : "Generate AI Analysis"}
      </Button>
    );
  }

  return (
    <div className="space-y-4 text-sm">
      <div className={`p-3 rounded-lg font-bold text-center ${
        analysis.overallRating === "EXCELLENT" ? "bg-success/20 text-success" :
        analysis.overallRating === "GOOD" ? "bg-blue-500/20 text-blue-400" :
        analysis.overallRating === "DEVELOPING" ? "bg-yellow-500/20 text-yellow-400" :
        "bg-red-500/20 text-red-400"
      }`}>
        Overall Rating: {analysis.overallRating}
      </div>
      
      <p className="text-white font-medium italic">"{analysis.summary}"</p>
      
      <div>
        <h4 className="font-bold text-[#FF6B1A] mb-1">Strengths</h4>
        <ul className="list-disc list-inside text-[#C8D5C9]">
          {analysis.strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}
        </ul>
      </div>

      <div>
        <h4 className="font-bold text-red-400 mb-1">Areas for Improvement</h4>
        <ul className="list-disc list-inside text-[#C8D5C9]">
          {analysis.weaknesses.map((s: string, i: number) => <li key={i}>{s}</li>)}
        </ul>
      </div>

      <div>
        <h4 className="font-bold text-blue-400 mb-1">Recommended Drills</h4>
        <div className="space-y-2">
          {analysis.recommendedDrills.map((d: any, i: number) => (
            <div key={i} className="bg-[#0D1F0F] p-2 rounded-md">
              <p className="font-bold text-white">{d.drill}</p>
              <p className="text-xs text-[#8B949E]">{d.reason} • {d.duration}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#1E3320]">
        <h4 className="font-bold text-white mb-1">Scout Readiness</h4>
        <p className={`font-bold ${analysis.scoutReadiness === "HIGH" ? "text-success" : analysis.scoutReadiness === "MEDIUM" ? "text-yellow-400" : "text-red-400"}`}>
          {analysis.scoutReadiness}
        </p>
        <p className="text-xs text-[#8B949E] mt-1">{analysis.scoutReadinessReason}</p>
      </div>

      <Button onClick={handleAnalyze} disabled={loading} variant="outline" className="w-full mt-4 border-[#1E3320] text-[#8B949E]">
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Brain className="w-4 h-4 mr-2" />}
        Regenerate
      </Button>
    </div>
  );
}
