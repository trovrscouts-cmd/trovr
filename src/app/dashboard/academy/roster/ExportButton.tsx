"use client";

import { useState } from "react";
import { Download, Loader2, Zap } from "lucide-react";
import Link from "next/link";

export default function ExportButton({ isPro }: { isPro: boolean }) {
  const [loading, setLoading] = useState(false);

  if (!isPro) {
    return (
      <Link
        href="/pricing"
        className="flex items-center gap-2 px-4 py-2 bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 text-[#FF6B1A] rounded-xl text-sm font-medium hover:bg-[#FF6B1A]/20 transition-colors"
      >
        <Zap className="w-4 h-4" /> Export Pipeline (Pro)
      </Link>
    );
  }

  const handleExport = async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/academy/export-pipeline");
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Export failed");
        setLoading(false);
        return;
      }

      // Build CSV
      const headers = [
        "Name", "Role", "IQ Score", "Matches", "Verified Matches",
        "Total Runs", "Total Wickets", "Batting Style", "Bowling Style",
        "Bowling Speed", "City", "State", "Highest Match Level",
        "Coach Endorsement", "Endorsed By", "Endorser Verified"
      ];

      const rows = data.players.map((p: any) => [
        p.name, p.role, p.iqScore, p.matches, p.verifiedMatches,
        p.totalRuns, p.totalWickets, p.battingStyle, p.bowlingStyle,
        p.bowlingSpeedKmh, p.city, p.state, p.highestMatchLevel,
        p.endorsement ? `"${p.endorsement.replace(/"/g, '""')}"` : "None",
        p.endorsedBy, p.endorserVerified
      ]);

      const csvContent = [
        `# Trovr Talent Pipeline — ${data.academy.name}`,
        `# Exported: ${new Date().toLocaleDateString("en-IN")}`,
        `# Total Players: ${data.totalPlayers}`,
        "",
        headers.join(","),
        ...rows.map((r: any[]) => r.join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `trovr-pipeline-${data.academy.name.replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Export failed. Please try again.");
    }

    setLoading(false);
  };

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 bg-[#1A5C38] hover:bg-[#1A5C38]/80 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Download className="w-4 h-4" />
      )}
      {loading ? "Exporting..." : "Export Talent Pipeline"}
    </button>
  );
}