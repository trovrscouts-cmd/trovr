"use client";

import { useState } from "react";
import StatForm from "./StatForm";
import MatchDetailModal from "@/components/stats/MatchDetailModal";
import { Plus, ChevronRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMatchLevelLabel, getMatchLevelColor } from "@/lib/matchLevels";

export default function StatsViewClient({ stats, playerName, targetUserId }: { stats: any[], playerName: string, targetUserId?: string }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedStat, setSelectedStat] = useState<any | null>(null);

  const t20Stats = stats.filter(s => s.matchType === "T20");
  const odStats = stats.filter(s => s.matchType === "ONE_DAY");
  const mdStats = stats.filter(s => s.matchType === "MULTI_DAY");

  function getFormatSummary(formatStats: any[]) {
    const matches = formatStats.length;
    const totalRuns = formatStats.reduce((s, st) => s + (st.runsScored || 0) + (st.innings1Runs || 0) + (st.innings2Runs || 0), 0);
    const totalWickets = formatStats.reduce((s, st) => s + (st.wickets || 0) + (st.innings1Wickets || 0) + (st.innings2Wickets || 0), 0);
    
    const oversToBalls = (o: number) => Math.floor(o) * 6 + Math.round((o % 1) * 10);
    const totalBallsBowled = formatStats.reduce((s, st) => s + (st.oversBowled ? oversToBalls(st.oversBowled) : 0) + (st.innings1Overs ? oversToBalls(st.innings1Overs) : 0) + (st.innings2Overs ? oversToBalls(st.innings2Overs) : 0), 0);
    
    const totalRC = formatStats.reduce((s, st) => s + (st.runsConceded || 0) + (st.innings1RC || 0) + (st.innings2RC || 0), 0);
    const totalBallsFaced = formatStats.reduce((s, st) => s + (st.ballsFaced || 0) + (st.innings1Balls || 0) + (st.innings2Balls || 0), 0);
    
    const economy = totalBallsBowled > 0 ? ((totalRC / totalBallsBowled) * 6).toFixed(2) : "-";
    const strikeRate = totalBallsFaced > 0 ? ((totalRuns / totalBallsFaced) * 100).toFixed(1) : "-";
    const avg = matches > 0 ? (totalRuns / matches).toFixed(1) : "-";
    
    return { matches, totalRuns, totalWickets, economy, strikeRate, avg };
  }

  const summaries = [
    { label: "T20", data: getFormatSummary(t20Stats) },
    { label: "One Day", data: getFormatSummary(odStats) },
    { label: "Multi Day", data: getFormatSummary(mdStats) },
  ];

  return (
    <div className="space-y-8">
      {/* Format Overviews */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summaries.map(s => (
          <div key={s.label} className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 hover:border-[#FF6B1A]/30 transition-colors">
            <h3 className="text-sm font-bold text-[#FF6B1A] uppercase tracking-wider mb-4">{s.label}</h3>
            {s.data.matches === 0 ? (
              <p className="text-[#8B949E] text-sm italic">No matches logged in this format yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-[10px] text-[#8B949E] uppercase mb-0.5">Matches</p><p className="text-xl font-bold text-white">{s.data.matches}</p></div>
                <div><p className="text-[10px] text-[#8B949E] uppercase mb-0.5">Runs</p><p className="text-xl font-bold text-white">{s.data.totalRuns}</p></div>
                <div><p className="text-[10px] text-[#8B949E] uppercase mb-0.5">Wickets</p><p className="text-xl font-bold text-white">{s.data.totalWickets}</p></div>
                <div><p className="text-[10px] text-[#8B949E] uppercase mb-0.5">Economy</p><p className="text-xl font-bold text-white">{s.data.economy}</p></div>
                <div><p className="text-[10px] text-[#8B949E] uppercase mb-0.5">Strike Rate</p><p className="text-xl font-bold text-white">{s.data.strikeRate}</p></div>
                <div><p className="text-[10px] text-[#8B949E] uppercase mb-0.5">Average</p><p className="text-xl font-bold text-white">{s.data.avg}</p></div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Match Button / Form */}
      <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Log Match Performance</h2>
          <Button onClick={() => setShowForm(!showForm)} variant={showForm ? "outline" : "default"} className={!showForm ? "bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold" : ""}>
            {showForm ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Add Match</>}
          </Button>
        </div>
        {showForm && (
          <div className="pt-4 border-t border-[#1E3320]">
            <StatForm onSuccess={() => setShowForm(false)} playerName={playerName} targetUserId={targetUserId} />
          </div>
        )}
      </div>

      {/* Match Log */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Match Log</h2>
        {stats.length === 0 ? (
          <p className="text-[#8B949E]">No matches logged yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.map(stat => (
              <div 
                key={stat.id} 
                onClick={() => setSelectedStat(stat)}
                className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 flex items-center justify-between cursor-pointer hover:border-[#FF6B1A]/50 transition-colors"
              >
                <div>
                  <h3 className="font-bold text-white">{stat.opponent}</h3>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-[#8B949E] flex-wrap">
                    <span>{new Date(stat.date).toLocaleDateString()}</span>
                    <span>·</span>
                    <span className="text-[#FF6B1A] font-medium">{stat.matchType.replace("_", " ")}</span>
                    <span>·</span>
                    <span className={`px-2 py-0.5 rounded-full font-medium ${getMatchLevelColor(stat.matchLevel || "CLUB")}`}>
                      {getMatchLevelLabel(stat.matchLevel || "CLUB")}
                    </span>
                    {stat.scorecardVerified && (
                      <>
                        <span>·</span>
                        <span className="text-[#22C55E] flex items-center gap-1"><Zap className="w-3 h-3" /> Verified</span>
                      </>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#8B949E]" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedStat && (
        <MatchDetailModal stat={selectedStat} onClose={() => setSelectedStat(null)} />
      )}
    </div>
  );
}
