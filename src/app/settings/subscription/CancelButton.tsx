"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CancelButton() {
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  const handleCancel = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/subscriptions/cancel", { method: "POST" });
      const data = await res.json();

      if (res.ok) {
        alert(data.message || "Subscription cancelled.");
        router.refresh();
      } else {
        alert(data.error || "Failed to cancel.");
      }
    } catch {
      alert("Network error. Please try again.");
    }
    setLoading(false);
    setConfirming(false);
  };

  return (
    <button
      onClick={handleCancel}
      disabled={loading}
      className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors disabled:opacity-50 ${
        confirming
          ? "bg-red-500 text-white hover:bg-red-600"
          : "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
      }`}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : confirming ? "Confirm Cancel" : "Cancel Subscription"}
    </button>
  );
}
