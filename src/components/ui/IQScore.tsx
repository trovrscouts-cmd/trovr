import Link from "next/link";
import { Zap, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface IQScoreProps {
  score: number | null;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  isProvisional?: boolean;
  showBreakdown?: boolean;
  breakdown?: {
    battingRating?: number;
    bowlingRating?: number;
    fieldingRating?: number;
    consistencyIndex?: number;
    trend?: "RISING" | "FALLING" | "STABLE";
    verifiedCount?: number;
    matchCount?: number;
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
  isProvisional = false,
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

  const iconSize = size === "xs" ? "w-2.5 h-2.5" : size === "sm" ? "w-3 h-3" : size === "lg" ? "w-5 h-5" : "w-4 h-4";

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <div className={`inline-flex items-center rounded-full border font-bold ${sizeClasses[size]} ${isProvisional ? "bg-[#8B949E]/15 border-[#8B949E]/40" : getBg(score)}`}>
          <Zap className={`${iconSize} ${isProvisional ? "text-[#8B949E]" : getColor(score)}`} />
          <span className={isProvisional ? "text-[#8B949E]" : getColor(score)}>
            {isProvisional ? "~" : ""}{score}
          </span>
          {showLabel && (
            <span className="text-[#8B949E] font-normal text-[0.7em]">
              {isProvisional ? "IQ · Provisional" : `IQ · ${getLabel(score)}`}
            </span>
          )}
        </div>

        {/* Trend indicator */}
        {breakdown?.trend && breakdown.trend !== "STABLE" && (
          <span className={`text-xs font-medium flex items-center gap-0.5 ${breakdown.trend === "RISING" ? "text-[#22C55E]" : "text-red-400"}`}>
            {breakdown.trend === "RISING"
              ? <TrendingUp className="w-3 h-3" />
              : <TrendingDown className="w-3 h-3" />
            }
            {breakdown.trend === "RISING" ? "Rising" : "Falling"}
          </span>
        )}
      </div>

      {isProvisional && (
        <p className="text-[#8B949E] text-xs">
          Provisional — verify {5 - (breakdown?.verifiedCount || 0)} more matches to get your full IQ score on the leaderboard.
        </p>
      )}

      {showBreakdown && breakdown && isPro && (
        <div className="bg-[#0D1F0F] border border-[#1E3320] rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-white font-semibold text-sm">Performance Breakdown</p>
            {breakdown.verifiedCount !== undefined && (
              <span className="text-[#8B949E] text-xs">{breakdown.verifiedCount}/{breakdown.matchCount} verified</span>
            )}
          </div>

          {/* Sub-ratings */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Batting", value: breakdown.battingRating, color: "text-[#FF6B1A]" },
              { label: "Bowling", value: breakdown.bowlingRating, color: "text-[#378ADD]" },
              { label: "Fielding", value: breakdown.fieldingRating, color: "text-[#22C55E]" },
            ].map(item => (
              item.value !== undefined && (
                <div key={item.label} className="text-center bg-[#152018] rounded-lg p-2">
                  <p className={`text-xl font-black ${item.color}`}>{item.value}</p>
                  <p className="text-[#8B949E] text-[10px] mt-0.5">{item.label}</p>
                </div>
              )
            ))}
          </div>

          {/* Consistency */}
          {breakdown.consistencyIndex !== undefined && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[#8B949E] text-xs">Consistency Index</span>
                <span className="text-white text-xs font-bold">{breakdown.consistencyIndex}/100</span>
              </div>
              <div className="h-1.5 bg-[#1E3320] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${breakdown.consistencyIndex >= 70 ? "bg-[#22C55E]" : breakdown.consistencyIndex >= 50 ? "bg-[#FF6B1A]" : "bg-red-400"}`}
                  style={{ width: `${breakdown.consistencyIndex}%` }}
                />
              </div>
              <p className="text-[#8B949E] text-[10px] mt-0.5">
                How consistent your performance is match to match
              </p>
            </div>
          )}

          <p className="text-[#8B949E] text-[10px] leading-relaxed">
            Score calculated from your verified match data only, normalized against par values for each format and match level. Verified badges, academy membership, and coach links have zero weight on this score.
          </p>
        </div>
      )}

      {showBreakdown && !isPro && (
        <Link href="/pricing" className="flex items-center gap-1.5 text-xs text-[#FF6B1A] hover:underline">
          <Zap className="w-3 h-3" /> Upgrade to Pro to see your batting, bowling and fielding ratings
        </Link>
      )}
    </div>
  );
}