"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function ApplicationStatusButton({ applicationId, currentStatus }: { applicationId: string; currentStatus: string }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(currentStatus);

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

  return (
    <select
      value={status}
      onChange={e => updateStatus(e.target.value)}
      disabled={loading}
      className="bg-[#0D1F0F] border border-[#1E3320] text-white text-sm rounded-lg px-3 py-2 disabled:opacity-50"
    >
      <option value="PENDING">Pending Review</option>
      <option value="ACCEPTED">Accepted</option>
      <option value="REJECTED">Rejected</option>
    </select>
  );
}
