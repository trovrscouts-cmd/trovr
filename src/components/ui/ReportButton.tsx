"use client";
import { useState } from "react";
import { Flag, X, Loader2, CheckCircle2 } from "lucide-react";

const REPORT_REASONS = [
  "Fake profile or impersonation",
  "Inappropriate content or behavior",
  "Spam or scam",
  "Harassment or abuse",
  "Fake or misleading statistics",
  "Other",
];

export default function ReportButton({ reportedUserId, reportedUserName }: { reportedUserId: string; reportedUserName: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!reason) {
      setError("Please select a reason.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/reports/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportedId: reportedUserId, reason, details })
      });
      const data = await res.json();

      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => { setOpen(false); setSubmitted(false); setReason(""); setDetails(""); }, 2000);
      } else {
        setError(data.error || "Failed to submit report.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs text-[#8B949E] hover:text-red-400 transition-colors"
        title="Report this profile"
      >
        <Flag className="w-3.5 h-3.5" /> Report
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => !loading && setOpen(false)}>
          <div className="bg-[#152018] border border-[#1E3320] rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-[#1E3320]">
              <h3 className="font-bold text-white">Report {reportedUserName}</h3>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 text-[#8B949E]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="p-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#22C55E] mx-auto mb-3" />
                <p className="text-white font-bold">Report submitted</p>
                <p className="text-[#8B949E] text-sm mt-1">Our team will review this shortly.</p>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <div className="space-y-2">
                  <p className="text-[#8B949E] text-xs font-medium">Reason</p>
                  {REPORT_REASONS.map(r => (
                    <label key={r} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                      <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} />
                      <span className="text-white text-sm">{r}</span>
                    </label>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="text-[#8B949E] text-xs font-medium">Additional details (optional)</p>
                  <textarea
                    value={details}
                    onChange={e => setDetails(e.target.value)}
                    rows={3}
                    className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-lg p-3 text-white text-sm resize-none focus:outline-none focus:border-[#FF6B1A]"
                    placeholder="Provide more context..."
                  />
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !reason}
                  className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flag className="w-4 h-4" />}
                  {loading ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
