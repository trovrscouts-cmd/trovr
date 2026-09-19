import Link from "next/link";
import { Zap } from "lucide-react";

interface IQScoreProps {
  score: number | null;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  showBreakdown?: boolean;
  breakdown?: {
    verificationRate: number;
    statDepth: number;
    formatDiversity: number;
    performanceTrend: number;
    coachEndorsed: number;
    academyVerified: number;
    recency: number;
  } | null;
  isPro?: boolean;
}

function getColor(score: number) {
  if (score >= 80) return "text-[#F5C842]";
  if (score >= 60) return "text-[#22C55E]";
  if (score >= 40) return "text-[#FF6B1A]";
  return "text-[#8B949E]";
}

function getBg(score: number) {
  if (score >= 80) return "bg-[#F5C842]/15 border-[#F5C842]/40";
  if (score >= 60) return "bg-[#22C55E]/15 border-[#22C55E]/40";
  if (score >= 40) return "bg-[#FF6B1A]/15 border-[#FF6B1A]/40";
  return "bg-[#8B949E]/15 border-[#8B949E]/40";
}

function getLabel(score: number) {
  if (score >= 80) return "Elite";
  if (score >= 60) return "Strong";
  if (score >= 40) return "Developing";
  return "Beginner";
}

export default function IQScore({
  score,
  size = "md",
  showLabel = true,
  showBreakdown = false,
  breakdown,
  isPro = false,
}: IQScoreProps) {
  if (score === null || score === undefined) return null;

  const sizeClasses = {
    xs: "text-xs px-1.5 py-0.5 gap-1",
    sm: "text-sm px-2 py-0.5 gap-1",
    md: "text-base px-3 py-1 gap-1.5",
    lg: "text-2xl px-4 py-2 gap-2",
  };

  return (
    <div className="space-y-3">
      <div className={`inline-flex items-center rounded-full border font-bold ${sizeClasses[size]} ${getBg(score)}`}>
        <Zap className={`${size === "xs" ? "w-2.5 h-2.5" : size === "sm" ? "w-3 h-3" : size === "lg" ? "w-5 h-5" : "w-4 h-4"} ${getColor(score)}`} />
        <span className={getColor(score)}>{score}</span>
        {showLabel && (
          <span className="text-[#8B949E] font-normal text-[0.7em]">IQ · {getLabel(score)}</span>
        )}
      </div>

      {showBreakdown && breakdown && isPro && (
        <div className="bg-[#0D1F0F] border border-[#1E3320] rounded-xl p-4 space-y-3">
          <p className="text-white font-semibold text-sm">Score Breakdown</p>
          {[
            { label: "Scorecard Verification", value: breakdown.verificationRate, max: 25, tip: "Verify more scorecards with photos" },
            { label: "Match History Depth", value: breakdown.statDepth, max: 20, tip: "Log more matches" },
            { label: "Format Diversity", value: breakdown.formatDiversity, max: 10, tip: "Play T20, ODI and Multi-Day formats" },
            { label: "Performance Trend", value: breakdown.performanceTrend, max: 20, tip: "Maintain consistent form" },
            { label: "Coach Endorsement", value: breakdown.coachEndorsed, max: 10, tip: "Get a verified coach" },
            { label: "Academy Verified", value: breakdown.academyVerified, max: 10, tip: "Join a verified academy" },
            { label: "Recent Activity", value: breakdown.recency, max: 5, tip: "Log a match in the last 60 days" },
          ].map(item => (
            <div key={item.label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[#8B949E] text-xs">{item.label}</span>
                <span className="text-white text-xs font-bold">{item.value}/{item.max}</span>
              </div>
              <div className="h-1.5 bg-[#1E3320] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    item.value === item.max
                      ? "bg-[#22C55E]"
                      : item.value > item.max / 2
                      ? "bg-[#FF6B1A]"
                      : "bg-[#F5C842]"
                  }`}
                  style={{ width: `${(item.value / item.max) * 100}%` }}
                />
              </div>
              {item.value < item.max && (
                <p className="text-[#8B949E] text-[10px] mt-0.5">{item.tip}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {showBreakdown && !isPro && (
        <Link href="/pricing" className="flex items-center gap-1.5 text-xs text-[#FF6B1A] hover:underline">
          <Zap className="w-3 h-3" /> Upgrade to Pro to see your full score breakdown
        </Link>
      )}
    </div>
  );
}