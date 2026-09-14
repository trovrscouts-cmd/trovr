"use client";
import { useState } from "react";
import MatchDetailModal from "@/components/stats/MatchDetailModal";
import { getMatchLevelLabel, getMatchLevelColor } from "@/lib/matchLevels";

export default function MatchStatsTable({ stats }: { stats: any[] }) {
  const [selectedStat, setSelectedStat] = useState<any | null>(null);
  
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-[#152018] text-[#8B949E]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Opponent</th>
              <th className="px-4 py-3 text-left">Format</th>
              <th className="px-4 py-3 text-left">Level</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Runs</th>
              <th className="px-4 py-3">Wickets</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {stats.map(stat => (
              <tr
                key={stat.id}
                className="border-b border-[#1E3320] hover:bg-[#152018] cursor-pointer transition-colors"
                onClick={() => setSelectedStat(stat)}
              >
                <td className="px-4 py-3 text-[#8B949E]">{new Date(stat.date).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3 font-medium text-white">{stat.opponent}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-[#FF6B1A]/10 text-[#FF6B1A] text-xs">{stat.matchType === "ONE_DAY" ? "ODI" : stat.matchType === "MULTI_DAY" ? "Multi-Day" : "T20"}</span></td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${getMatchLevelColor(stat.matchLevel || "CLUB")}`}>
                    {getMatchLevelLabel(stat.matchLevel || "CLUB")}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#8B949E] capitalize text-xs">{stat.rolePlayed.replace(/_/g, " ").toLowerCase()}</td>
                <td className="px-4 py-3 font-bold text-white">{stat.runsScored ?? "-"}</td>
                <td className="px-4 py-3 font-bold text-white">{stat.wickets ?? "-"}</td>
                <td className="px-4 py-3">
                  {stat.scorecardVerified ? (
                    <span className="text-[#22C55E] text-xs font-bold">✓ AI Verified</span>
                  ) : (
                    <span className="text-[#8B949E] text-xs">Unverified</span>
                  )}
                </td>
                <td className="px-4 py-3 text-[#FF6B1A] text-xs font-medium">View →</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedStat && <MatchDetailModal stat={selectedStat} onClose={() => setSelectedStat(null)} />}
    </>
  );
}
