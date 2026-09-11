"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ApprovalButton({
  userId,
  action
}: {
  userId: string;
  action: "approve" | "reject";
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handle = async () => {
    setLoading(true);
    await fetch("/api/admin/approve-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action }),
    });
    router.refresh();
    setLoading(false);
  };

  return (
    <button
      onClick={handle}
      disabled={loading}
      className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 flex items-center gap-2 min-w-[110px] justify-center ${
        action === "approve"
          ? "bg-[#22C55E]/15 text-[#22C55E] hover:bg-[#22C55E]/25 border border-[#22C55E]/30"
          : "bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30"
      }`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : action === "approve" ? (
        "✓ Approve"
      ) : (
        "✗ Reject"
      )}
    </button>
  );
}