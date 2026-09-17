"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Link from "next/link";

export default function StudentRequestButtons({ requestId }: { requestId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  const respond = async (action: "accept" | "decline") => {
    setLoading(true);
    setError("");
    setUpgradeRequired(false);

    const res = await fetch("/api/coach/respond-student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, action })
    });

    const data = await res.json();

    if (!res.ok) {
      if (data.upgradeRequired) {
        setUpgradeRequired(true);
      }
      setError(data.error || "Failed");
      setLoading(false);
      return;
    }

    window.location.reload();
  };

  if (upgradeRequired) {
    return (
      <div className="flex items-center gap-2">
        <p className="text-xs text-[#FF6B1A]">Student limit reached</p>
        <Link
          href="/pricing"
          className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg"
        >
          Upgrade →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2">
        <button
          onClick={() => respond("accept")}
          disabled={loading}
          className="px-3 py-1.5 bg-[#22C55E]/20 text-[#22C55E] rounded-lg text-xs font-bold hover:bg-[#22C55E]/30 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Accept"}
        </button>
        <button
          onClick={() => respond("decline")}
          disabled={loading}
          className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/30 disabled:opacity-50"
        >
          Decline
        </button>
      </div>
      {error && !upgradeRequired && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}