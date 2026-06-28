"use client";
import { useState } from "react";
import { Brain, Loader2, RefreshCw, TrendingUp, Target, AlertTriangle, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

export default function AiReportsClient({ stats, playerName, playerRole, playerState }: {
  stats: any[];
  playerName: string;
  playerRole: string;
  playerState: string;
}) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalysis = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/player-insight", { method: "POST" });
      const data = await res.json();
      if (data.insight) {
        setAnalysis({ insight: data.insight });
      } else {
        setError(data.error || "Could not generate analysis. Log at least 3 matches first.");
      }
    } catch {
      setError("Failed to connect to AI. Please try again.");
    }
    setLoading(false);
  };

  if (stats.length < 3) {
    return (
      <Card className="border-dashed border-[#1E3320]">
        <CardContent className="p-12 text-center">
          <Brain className="w-12 h-12 text-[#8B949E] mx-auto mb-4 opacity-50" />
          <h3 className="text-white font-bold text-lg mb-2">Not enough data yet</h3>
          <p className="text-[#8B949E] text-sm">Log at least 3 matches in your Stats page to unlock AI analysis.</p>
          <p className="text-[#8B949E] text-xs mt-2">You have {stats.length} match{stats.length !== 1 ? "es" : ""} logged.</p>
        </CardContent>
      </Card>
    );
  }

  // Build chart data from real stats
  const chartData = stats.slice(0, 10).reverse().map((s, i) => ({
    match: `M${i + 1}`,
    runs: s.runsScored || 0,
    wickets: s.wickets || 0,
    economy: s.oversBowled && s.runsConceded
      ? parseFloat(((s.runsConceded / (Math.floor(s.oversBowled) + (s.oversBowled % 1) / 0.6))).toFixed(2))
      : null,
  }));

  const totalRuns = stats.reduce((s, st) => s + (st.runsScored || 0), 0);
  const totalWickets = stats.reduce((s, st) => s + (st.wickets || 0), 0);
  const totalOvers = stats.reduce((s, st) => s + (st.oversBowled || 0), 0);
  const totalRC = stats.reduce((s, st) => s + (st.runsConceded || 0), 0);
  const avgEconomy = totalOvers > 0 ? (totalRC / (Math.floor(totalOvers) + (totalOvers % 1) / 0.6)).toFixed(2) : "-";

  return (
    <div className="space-y-8">
      {/* AI Insight Card */}
      <Card className="border-[#FF6B1A]/30 bg-[#FF6B1A]/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-[#FF6B1A]" /> AI Performance Insight
            </CardTitle>
            <Button
              onClick={fetchAnalysis}
              disabled={loading}
              variant="outline"
              size="sm"
              className="border-[#FF6B1A]/30 text-[#FF6B1A] hover:bg-[#FF6B1A]/10"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
              {loading ? "Analysing..." : analysis ? "Refresh" : "Generate Analysis"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
          {analysis ? (
            <p className="text-[#C8D5C9] leading-relaxed text-[15px] whitespace-pre-wrap">{analysis.insight}</p>
          ) : (
            <p className="text-[#8B949E] text-sm">Click "Generate Analysis" to get personalised AI insights based on your last {stats.length} matches.</p>
          )}
        </CardContent>
      </Card>

      {/* Career Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Matches", value: stats.length },
          { label: "Total Runs", value: totalRuns },
          { label: "Total Wickets", value: totalWickets },
          { label: "Avg Economy", value: avgEconomy },
        ].map(({ label, value }) => (
          <div key={label} className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 text-center">
            <p className="text-[10px] text-[#8B949E] uppercase tracking-wider mb-1">{label}</p>
            <p className="text-2xl font-bold text-[#FF6B1A]">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-white text-base">Runs Per Match</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E3320" />
                  <XAxis dataKey="match" stroke="#8B949E" fontSize={11} />
                  <YAxis stroke="#8B949E" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "#152018", borderColor: "#1E3320", color: "#fff" }} />
                  <Line type="monotone" dataKey="runs" stroke="#FF6B1A" strokeWidth={2} dot={{ r: 4, fill: "#FF6B1A" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white text-base">Wickets Per Match</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E3320" />
                  <XAxis dataKey="match" stroke="#8B949E" fontSize={11} />
                  <YAxis stroke="#8B949E" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "#152018", borderColor: "#1E3320", color: "#fff" }} />
                  <Line type="monotone" dataKey="wickets" stroke="#22C55E" strokeWidth={2} dot={{ r: 4, fill: "#22C55E" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Matches Table */}
      <Card>
        <CardHeader><CardTitle className="text-white">Recent Match Log</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-[#8B949E] text-xs uppercase border-b border-[#1E3320]">
                <tr>
                  {["Date", "Opponent", "Format", "Runs", "Wickets", "Economy"].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.slice(0, 10).map((stat, i) => {
                  const balls = stat.oversBowled ? Math.floor(stat.oversBowled) * 6 + Math.round((stat.oversBowled % 1) * 10) : 0;
                  const eco = balls > 0 && stat.runsConceded ? ((stat.runsConceded / balls) * 6).toFixed(2) : "-";
                  return (
                    <tr key={stat.id} className="border-b border-[#1E3320]/50 hover:bg-[#152018]">
                      <td className="px-4 py-3 text-[#8B949E]">{new Date(stat.date).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3 text-white font-medium">{stat.opponent}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-[#FF6B1A]/10 text-[#FF6B1A] text-xs rounded-full">{stat.matchType === "ONE_DAY" ? "ODI" : stat.matchType === "MULTI_DAY" ? "Multi-Day" : "T20"}</span></td>
                      <td className="px-4 py-3 text-white font-bold">{stat.runsScored ?? "-"}</td>
                      <td className="px-4 py-3 text-white font-bold">{stat.wickets ?? "-"}</td>
                      <td className="px-4 py-3 text-white">{eco}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
