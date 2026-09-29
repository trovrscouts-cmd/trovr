"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminVerifyButton({
  userId,
  isVerified,
  isPro,
  role,
}: {
  userId: string;
  isVerified: boolean;
  isPro: boolean;
  role: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!isPro) {
    return (
      <div className="space-y-2">
        <p className="text-yellow-400 text-xs">
          User is on Free plan — cannot receive Trovr Verified badge.
        </p>
        <Link
          href="/pricing"
          className="text-xs text-[#FF6B1A] hover:underline"
          target="_blank"
        >
          View pricing →
        </Link>
      </div>
    );
  }

  const handle = async () => {
    setLoading(true);
    await fetch("/api/admin/verify-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: isVerified ? "unverify" : "verify", role }),
    });
    router.refresh();
    setLoading(false);
  };

  return (
    <button
      onClick={handle}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 ${
        isVerified
          ? "bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30"
          : "bg-[#22C55E]/15 text-[#22C55E] hover:bg-[#22C55E]/25 border border-[#22C55E]/30"
      }`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isVerified ? (
        <><ShieldOff className="w-4 h-4" /> Remove Verified Badge</>
      ) : (
        <><ShieldCheck className="w-4 h-4" /> Grant Trovr Verified Badge</>
      )}
    </button>
  );
}