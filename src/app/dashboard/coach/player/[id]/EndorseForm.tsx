"use client";

import { useState } from "react";
import { Award, Loader2, CheckCircle2, X, Zap } from "lucide-react";
import Link from "next/link";

export default function EndorseForm({
  playerId,
  playerName,
  existingEndorsement,
  isPro,
}: {
  playerId: string;
  playerName: string;
  existingEndorsement?: string;
  isPro: boolean;
}) {
  const [content, setContent] = useState(existingEndorsement || "");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  if (!isPro) {
    return (
      <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/20 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-5 h-5 text-[#FF6B1A]" />
          <p className="text-[#FF6B1A] font-bold text-sm">Pro Coach Feature</p>
        </div>
        <p className="text-[#8B949E] text-sm mb-4">
          Upgrade to Pro Coach to write public endorsements for your students.
          Endorsements appear on player profiles and boost their Trovr IQ Score.
        </p>
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF6B1A] text-white text-sm font-bold rounded-lg hover:bg-[#FF6B1A]/90"
        >
          <Zap className="w-3 h-3" /> Upgrade to Pro
        </Link>
      </div>
    );
  }

  const handleSave = async () => {
    if (!content.trim()) return;
    setLoading(true);
    setError("");

    const res = await fetch("/api/coach/endorse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, content }),
    });

    const data = await res.json();

    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } else {
      setError(data.error || "Failed to save endorsement");
    }

    setLoading(false);
  };

  const handleDelete = async () => {
    setLoading(true);
    await fetch("/api/coach/endorse", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId }),
    });
    setContent("");
    setLoading(false);
  };

  return (
    <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Award className="w-4 h-4 text-[#FF6B1A]" />
        <p className="text-white font-bold text-sm">
          Public Endorsement for {playerName}
        </p>
      </div>
      <p className="text-[#8B949E] text-xs mb-3 leading-relaxed">
        This appears publicly on {playerName}'s profile. Be specific — mention their
        strongest skill and readiness level. Max 150 characters.
      </p>

      <textarea
        value={content}
        onChange={e => setContent(e.target.value.slice(0, 150))}
        rows={3}
        placeholder="e.g. Exceptional reverse swing at pace. Clean action, strong under pressure. Ready for district-level trials."
        className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-lg p-3 text-white text-sm resize-none focus:outline-none focus:border-[#FF6B1A] placeholder:text-[#8B949E] transition-colors"
      />

      <div className="flex items-center justify-between mt-2">
        <span className={`text-xs font-mono ${content.length > 130 ? "text-[#FF6B1A]" : "text-[#8B949E]"}`}>
          {150 - content.length} chars left
        </span>
        <div className="flex gap-2">
          {existingEndorsement && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex items-center gap-1 px-3 py-1.5 text-red-400 hover:bg-red-500/10 rounded-lg text-xs transition-colors"
            >
              <X className="w-3 h-3" /> Remove
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !content.trim()}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-40 text-white text-xs font-bold rounded-lg transition-colors"
          >
            {loading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : saved ? (
              <CheckCircle2 className="w-3 h-3" />
            ) : (
              <Award className="w-3 h-3" />
            )}
            {loading ? "Saving..." : saved ? "Saved!" : existingEndorsement ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
    </div>
  );
}