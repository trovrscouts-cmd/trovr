"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function VerifyButton({ profileId, action }: { profileId: string; action: "approve" | "reject" }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handle = async () => {
    setLoading(true);
    await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, action }),
    });
    router.refresh();
    setLoading(false);
  };

  return (
    <button
      onClick={handle}
      disabled={loading}
      className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 ${
        action === "approve"
          ? "bg-[#22C55E]/15 text-[#22C55E] hover:bg-[#22C55E]/25"
          : "bg-red-500/15 text-red-400 hover:bg-red-500/25"
      }`}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : action === "approve" ? "✓ Verify" : "✗ Reject"}
    </button>
  );
}
