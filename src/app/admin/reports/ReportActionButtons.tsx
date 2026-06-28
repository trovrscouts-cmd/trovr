"use client";
import { useState } from "react";
import { Check, X, ShieldAlert } from "lucide-react";

export default function ReportActionButtons({ reportId, currentStatus }: { reportId: string, currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleAction = async (newStatus: string) => {
    setLoading(true);
    const res = await fetch("/api/admin/reports/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status: newStatus })
    });
    if (res.ok) setStatus(newStatus);
    setLoading(false);
  };

  if (status !== "PENDING") {
    return <span className="text-[#8B949E] text-xs">Resolved</span>;
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <button
        onClick={() => handleAction("ACTION_TAKEN")}
        disabled={loading}
        title="Mark Action Taken"
        className="p-1.5 bg-red-500/20 text-red-500 rounded hover:bg-red-500/30 transition-colors disabled:opacity-50"
      >
        <ShieldAlert className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleAction("DISMISSED")}
        disabled={loading}
        title="Dismiss Report"
        className="p-1.5 bg-zinc-500/20 text-zinc-400 rounded hover:bg-zinc-500/30 transition-colors disabled:opacity-50"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
