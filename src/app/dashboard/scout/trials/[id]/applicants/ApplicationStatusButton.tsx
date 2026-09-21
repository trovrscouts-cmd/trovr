"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function ApplicationStatusButton({
  applicationId,
  currentStatus,
}: {
  applicationId: string;
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const updateStatus = async (newStatus: string) => {
    setLoading(true);
    const res = await fetch("/api/trials/update-application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId, status: newStatus })
    });
    if (res.ok) setStatus(newStatus);
    setLoading(false);
  };

  const colors: Record<string, string> = {
    PENDING: "bg-[#8B949E]/20 text-[#8B949E]",
    ACCEPTED: "bg-[#22C55E]/20 text-[#22C55E]",
    REJECTED: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="flex-shrink-0">
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#8B949E]" />
      ) : (
        <select
          value={status}
          onChange={e => updateStatus(e.target.value)}
          className={`text-xs font-bold px-2 py-1.5 rounded-lg border-0 focus:outline-none cursor-pointer ${colors[status] || colors.PENDING}`}
        >
          <option value="PENDING">Pending</option>
          <option value="ACCEPTED">Accept</option>
          <option value="REJECTED">Reject</option>
        </select>
      )}
    </div>
  );
}