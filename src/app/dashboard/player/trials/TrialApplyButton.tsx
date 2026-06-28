"use client";
import { useState } from "react";

export default function TrialApplyButton({ trialId, hasApplied, applicationStatus, isPast, applyLink }: any) {
  const [applied, setApplied] = useState(hasApplied);
  const [status, setStatus] = useState(applicationStatus);
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async () => {
    if (applyLink) { window.open(applyLink, "_blank"); return; }
    setIsApplying(true);
    const res = await fetch("/api/trials/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trialId }),
    });
    if (res.ok) { setApplied(true); setStatus("PENDING"); }
    setIsApplying(false);
  };

  if (isPast) return <button disabled className="px-6 py-2 rounded-xl bg-[#1E3320] text-[#8B949E] text-sm font-medium cursor-not-allowed">Applications Closed</button>;

  if (applied) {
    const statusColors: Record<string, string> = {
      PENDING: "bg-[#FF6B1A]/15 text-[#FF6B1A]",
      ACCEPTED: "bg-[#22C55E]/15 text-[#22C55E]",
      REJECTED: "bg-red-500/15 text-red-400",
    };
    return (
      <span className={`px-6 py-2 rounded-xl text-sm font-bold ${statusColors[status] || statusColors.PENDING}`}>
        {status === "PENDING" ? "⏳ Applied — Awaiting Response" : status === "ACCEPTED" ? "✅ Application Accepted!" : "❌ Not Selected"}
      </span>
    );
  }

  return (
    <button
      onClick={handleApply}
      disabled={isApplying}
      className="px-6 py-2 rounded-xl bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold text-sm transition-all active:scale-95 disabled:opacity-60"
    >
      {isApplying ? "Applying..." : applyLink ? "Apply via External Link →" : "Apply Now"}
    </button>
  );
}
