"use client";
import { X, Target, Zap, Shield, Activity } from "lucide-react";
import { getMatchLevelLabel, getMatchLevelColor } from "@/lib/matchLevels";

interface MatchDetailProps {
  stat: any;
  onClose: () => void;
}

export default function MatchDetailModal({ stat, onClose }: MatchDetailProps) {
  // Calculate derived stats
  const strikeRate = stat.ballsFaced > 0 ? ((stat.runsScored / stat.ballsFaced) * 100).toFixed(1) : "-";
  
  const oversToDecimal = (overs: number) => {
    const fullOvers = Math.floor(overs);
    const balls = Math.round((overs % 1) * 10);
    return fullOvers * 6 + balls;
  };
  
  const totalBalls = stat.oversBowled ? oversToDecimal(stat.oversBowled) : 0;
  const economy = totalBalls > 0 ? ((stat.runsConceded / totalBalls) * 6).toFixed(2) : "-";
  const bowlingAvg = stat.wickets > 0 ? (stat.runsConceded / stat.wickets).toFixed(1) : "-";
  
  const isBatting = ["BATTING", "BOTH", "WICKETKEEPER_BATTING"].includes(stat.rolePlayed);
  const isBowling = ["BOWLING", "BOTH"].includes(stat.rolePlayed);
  const isKeeper = stat.rolePlayed === "WICKETKEEPER_BATTING";
  const isMultiDay = stat.matchType === "MULTI_DAY";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={onClose}>
      <div 
        className="bg-[#152018] border border-[#1E3320] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-[#1E3320]">
          <div>
            <h2 className="text-xl font-bold text-white">{stat.opponent}</h2>
            <div className="flex items-center gap-3 mt-1 text-sm text-[#8B949E]">
              <span>{new Date(stat.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
              <span>·</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#FF6B1A]/20 text-[#FF6B1A] text-xs font-medium">
                {stat.matchType === "ONE_DAY" ? "One Day" : stat.matchType === "MULTI_DAY" ? "Multi Day" : "T20"}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getMatchLevelColor(stat.matchLevel || "CLUB")}`}>
                {getMatchLevelLabel(stat.matchLevel || "CLUB")}
              </span>
              
              <span>·</span>
              <span>{stat.venue}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 text-[#8B949E] hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Batting Stats */}
          {isBatting && (
            <div>
              <h3 className="text-sm font-semibold text-[#FF6B1A] uppercase tracking-wider mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Batting Performance
              </h3>
              
              {isMultiDay ? (
                <div className="space-y-4">
                  {[1, 2].map(inn => {
                    const runs = stat[`innings${inn}Runs`];
                    const balls = stat[`innings${inn}Balls`];
                    const fours = stat[`innings${inn}Fours`];
                    const sixes = stat[`innings${inn}Sixes`];
                    const dismissal = stat[`innings${inn}Dismissal`];
                    const sr = balls > 0 ? ((runs / balls) * 100).toFixed(1) : "-";
                    
                    if (runs === null || runs === undefined) return null;
                    
                    return (
                      <div key={inn} className="bg-[#1A2E1C] rounded-xl p-4">
                        <p className="text-xs text-[#8B949E] font-medium mb-3">{inn === 1 ? "1st" : "2nd"} Innings</p>
                        <div className="grid grid-cols-3 gap-3">
                          <StatCell label="Runs" value={runs ?? "-"} highlight />
                          <StatCell label="Balls" value={balls ?? "-"} />
                          <StatCell label="Strike Rate" value={sr} />
                          <StatCell label="Fours" value={fours ?? "-"} />
                          <StatCell label="Sixes" value={sixes ?? "-"} />
                          <StatCell label="Dismissal" value={dismissal || "Not Out"} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <StatCell label="Runs" value={stat.runsScored ?? "-"} highlight />
                  <StatCell label="Balls Faced" value={stat.ballsFaced ?? "-"} />
                  <StatCell label="Strike Rate" value={strikeRate} />
                  <StatCell label="Fours (4s)" value={stat.fours ?? "-"} />
                  <StatCell label="Sixes (6s)" value={stat.sixes ?? "-"} />
                  <StatCell label="How Out" value={stat.dismissal || "Not Out"} />
                  <StatCell label="Batting Position" value={stat.battingPos ?? "-"} />
                </div>
              )}
            </div>
          )}

          {/* Bowling Stats */}
          {isBowling && (
            <div>
              <h3 className="text-sm font-semibold text-[#22C55E] uppercase tracking-wider mb-4 flex items-center gap-2">
                <Target className="w-4 h-4" /> Bowling Performance
              </h3>
              
              {isMultiDay ? (
                <div className="space-y-4">
                  {[1, 2].map(inn => {
                    const overs = stat[`innings${inn}Overs`];
                    const wkts = stat[`innings${inn}Wickets`];
                    const rc = stat[`innings${inn}RunsConceded`];
                    
                    if (overs === null || overs === undefined) return null;
                    const balls = overs ? (Math.floor(overs) * 6 + Math.round((overs % 1) * 10)) : 0;
                    const eco = balls > 0 ? ((rc / balls) * 6).toFixed(2) : "-";
                    
                    return (
                      <div key={inn} className="bg-[#1A2E1C] rounded-xl p-4">
                        <p className="text-xs text-[#8B949E] font-medium mb-3">{inn === 1 ? "1st" : "2nd"} Innings</p>
                        <div className="grid grid-cols-3 gap-3">
                          <StatCell label="Wickets" value={wkts ?? "-"} highlight />
                          <StatCell label="Overs" value={overs ?? "-"} />
                          <StatCell label="Economy" value={eco} />
                          <StatCell label="Runs Conceded" value={rc ?? "-"} />
                          <StatCell label="Maidens" value={stat[`innings${inn}Maidens`] ?? "-"} />
                          <StatCell label="Dots" value={stat[`innings${inn}Dots`] ?? "-"} />
                          <StatCell label="Wides" value={stat[`innings${inn}Wides`] ?? "-"} />
                          <StatCell label="No Balls" value={stat[`innings${inn}NoBalls`] ?? "-"} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <StatCell label="Wickets" value={stat.wickets ?? "-"} highlight />
                  <StatCell label="Overs" value={stat.oversBowled ?? "-"} />
                  <StatCell label="Economy" value={economy} />
                  <StatCell label="Runs Conceded" value={stat.runsConceded ?? "-"} />
                  <StatCell label="Bowling Avg" value={bowlingAvg} />
                  <StatCell label="Maidens" value={stat.maidens ?? "-"} />
                  <StatCell label="Dots" value={stat.dots ?? "-"} />
                  <StatCell label="Wides" value={stat.wides ?? "-"} />
                  <StatCell label="No Balls" value={stat.noBalls ?? "-"} />
                </div>
              )}
            </div>
          )}

          {/* Wicketkeeper Stats */}
          {isKeeper && (
            <div>
              <h3 className="text-sm font-semibold text-[#F5C842] uppercase tracking-wider mb-4 flex items-center gap-2">
                <Shield className="w-4 h-4" /> Keeping Performance
              </h3>
              <div className="grid grid-cols-3 gap-3">
                <StatCell label="Catches" value={stat.catches ?? "-"} highlight />
                <StatCell label="Stumpings" value={stat.stumpings ?? "-"} highlight />
              </div>
            </div>
          )}

          {/* Scorecard */}
          {stat.scorecardUrl && (
            <div>
              <h3 className="text-sm font-semibold text-[#8B949E] uppercase tracking-wider mb-3">Verified Scorecard</h3>
              <div className="relative rounded-xl overflow-hidden border border-[#1E3320]">
                <img src={stat.scorecardUrl} alt="Match scorecard" className="w-full object-cover max-h-64" />
                {stat.scorecardVerified && (
                  <div className="absolute top-3 right-3 bg-[#22C55E] text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3" /> AI Verified
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCell({ label, value, highlight }: { label: string; value: any; highlight?: boolean }) {
  return (
    <div className="bg-[#0D1F0F] rounded-lg p-3 text-center border border-[#1E3320]/50">
      <p className="text-[10px] text-[#8B949E] uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-lg font-bold ${highlight ? "text-[#FF6B1A]" : "text-white"}`}>{value}</p>
    </div>
  );
}
