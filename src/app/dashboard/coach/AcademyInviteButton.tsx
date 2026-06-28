"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function AcademyInviteButton({ invitationId, action }: { invitationId: string; action: "accept" | "decline" }) {
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true);
    await fetch("/api/coach/respond-academy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationId, action })
    });
    window.location.reload();
  };

  return (
    <button
      onClick={handle}
      disabled={loading}
      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 ${
        action === "accept"
          ? "bg-[#22C55E]/20 text-[#22C55E] hover:bg-[#22C55E]/30"
          : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
      }`}
    >
      {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : action === "accept" ? "Accept" : "Decline"}
    </button>
  );
}
