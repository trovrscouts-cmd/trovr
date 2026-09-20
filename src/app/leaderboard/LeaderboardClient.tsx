"use client";

import { useRouter } from "next/navigation";
import { Trophy, Medal, Share2 } from "lucide-react";
import Link from "next/link";
import IQScore from "@/components/ui/IQScore";

const ROLES = [
  { value: "BATTING", label: "Batsmen" },
  { value: "BOWLING", label: "Bowlers" },
  { value: "BOTH", label: "All-Rounders" },
  { value: "WICKETKEEPER_BATTING", label: "Wicketkeeper-Batsmen" },
];

export default function LeaderboardClient({
  entries,
  selectedRole,
  selectedState,
  states,
}: {
  entries: any[];
  selectedRole: string;
  selectedState?: string;
  states: string[];
}) {
  const router = useRouter();

  const handleShare = async (entry: any) => {
    const roleLabel = ROLES.find(r => r.value === entry.playerRole)?.label || "Player";
    const text = `${entry.user.name} is ranked #${entry.rank} ${roleLabel}${entry.state ? ` in ${entry.state}` : " in India"} on Trovr with an IQ Score of ${Math.round(entry.iqScore)}! 🏏`;
    const url = `https://www.trovr.in/player/${entry.user.id}`;
    if (navigator.share) {
      await navigator.share({ title: "Trovr Leaderboard", text, url });
    } else {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      alert("Copied to clipboard!");
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-[#F5C842]" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-[#C0C0C0]" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-[#CD7F32]" />;
    return <span className="text-[#8B949E] font-mono text-sm w-5 text-center">#{rank}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {ROLES.map(r => (
            <button
              key={r.value}
              onClick={() => router.push(`/leaderboard?role=${r.value}${selectedState ? `&state=${selectedState}` : ""}`)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedRole === r.value
                  ? "bg-[#FF6B1A] text-white"
                  : "bg-[#152018] border border-[#1E3320] text-[#8B949E] hover:text-white hover:border-[#FF6B1A]/50"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <select
          value={selectedState || ""}
          onChange={e => router.push(`/leaderboard?role=${selectedRole}${e.target.value ? `&state=${e.target.value}` : ""}`)}
          className="bg-[#152018] border border-[#1E3320] text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#FF6B1A]"
        >
          <option value="">All India</option>
          {states.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Rankings */}
      {entries.length === 0 ? (
        <div className="text-center py-20 bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl">
          <Trophy className="w-12 h-12 mx-auto mb-4 opacity-30 text-[#FF6B1A]" />
          <p className="text-white font-semibold">No players ranked yet</p>
          <p className="text-[#8B949E] text-sm mt-1">
            Players appear here once they log and verify match stats.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry: any) => {
            const user = entry.user;
            const profile = user.profile;

            return (
              <div
                key={entry.id}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all hover:border-[#FF6B1A]/30 ${
                  entry.rank <= 3
                    ? "bg-[#FF6B1A]/5 border-[#FF6B1A]/20"
                    : "bg-[#152018] border-[#1E3320]"
                }`}
              >
                {/* Rank */}
                <div className="w-8 flex items-center justify-center flex-shrink-0">
                  {getRankIcon(entry.rank)}
                </div>

                {/* Avatar */}
                <Link href={`/player/${user.id}`} className="w-11 h-11 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold flex-shrink-0 hover:ring-2 hover:ring-[#FF6B1A] transition-all">
                  {user.image ? (
                    <img src={user.image} className="w-full h-full object-cover" alt="" />
                  ) : (
                    user.name?.charAt(0)
                  )}
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/player/${user.id}`} className="font-bold text-white hover:text-[#FF6B1A] transition-colors truncate">
                      {user.name}
                    </Link>
                    {profile?.isVerified && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#22C55E]/20 text-[#22C55E] font-bold">✓</span>
                    )}
                    {profile?.academyVerified && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F5C842]/20 text-[#F5C842] font-bold">🏫</span>
                    )}
                  </div>
                  <p className="text-[#8B949E] text-xs">
                    {profile?.city ? `${profile.city}, ` : ""}
                    {profile?.state || ""}
                  </p>
                </div>

                {/* IQ Score */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <IQScore score={Math.round(entry.iqScore)} size="sm" />
                  <button
                    onClick={() => handleShare(entry)}
                    className="p-2 rounded-full hover:bg-white/10 text-[#8B949E] hover:text-white transition-colors"
                    title="Share this ranking"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-center text-xs text-[#8B949E]">
        Rankings updated weekly · Based on Trovr IQ Score
      </p>
    </div>
  );
}