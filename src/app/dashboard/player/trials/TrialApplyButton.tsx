"use client";
import { useState } from "react";
import Link from "next/link";

export default function TrialApplyButton({
  trialId,
  hasApplied,
  applicationStatus,
  isPast,
  applyLink,
  isLimitReached
}: {
  trialId: string;
  hasApplied: boolean;
  applicationStatus?: string;
  isPast: boolean;
  applyLink?: string;
  isLimitReached?: boolean;
}) {
  const [applied, setApplied] = useState(hasApplied);
  const [status, setStatus] = useState(applicationStatus);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState("");

  const handleApply = async () => {
    if (applyLink) { window.open(applyLink, "_blank"); return; }
    setIsApplying(true);
    setError("");
    const res = await fetch("/api/trials/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trialId }),
    });
    const data = await res.json();
    if (res.ok) {
      setApplied(true);
      setStatus("PENDING");
    } else {
      setError(data.error || "Failed to apply");
    }
    setIsApplying(false);
  };

  if (isPast) return (
    <button disabled className="px-6 py-2 rounded-xl bg-[#1E3320] text-[#8B949E] text-sm font-medium cursor-not-allowed">
      Applications Closed
    </button>
  );

  if (applied) {
    const statusColors: Record<string, string> = {
      PENDING: "bg-[#FF6B1A]/15 text-[#FF6B1A]",
      ACCEPTED: "bg-[#22C55E]/15 text-[#22C55E]",
      REJECTED: "bg-red-500/15 text-red-400",
    };
    return (
      <span className={`px-6 py-2 rounded-xl text-sm font-bold ${statusColors[status || "PENDING"]}`}>
        {status === "PENDING" ? "⏳ Applied — Awaiting Response" : status === "ACCEPTED" ? "✅ Accepted!" : "❌ Not Selected"}
      </span>
    );
  }

  if (isLimitReached) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-[#8B949E] text-sm">Monthly limit reached</span>
        <Link href="/pricing" className="px-4 py-2 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg">
          Upgrade →
        </Link>
      </div>
    );
  }

  return (
    <div>
      {error && <p className="text-red-400 text-xs mb-2">{error}</p>}
      <button
        onClick={handleApply}
        disabled={isApplying}
        className="px-6 py-2 rounded-xl bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold text-sm transition-all active:scale-95 disabled:opacity-60"
      >
        {isApplying ? "Applying..." : applyLink ? "Apply via External Link →" : "Apply Now"}
      </button>
    </div>
  );
}