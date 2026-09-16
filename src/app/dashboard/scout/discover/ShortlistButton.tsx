"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BookmarkPlus, BookmarkCheck, Loader2 } from "lucide-react";
import { addToShortlist } from "@/app/actions/scout";
import Link from "next/link";

export default function ShortlistButton({
  playerId,
  isShortlisted = false,
  isLimitReached = false,
}: {
  playerId: string;
  isShortlisted?: boolean;
  isLimitReached?: boolean;
}) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(isShortlisted);
  const [errorMsg, setErrorMsg] = useState("");

  if (saved) {
    return (
      <div
        className="p-2 rounded-md border border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E] flex items-center justify-center"
        title="Shortlisted"
      >
        <BookmarkCheck className="w-4 h-4" />
      </div>
    );
  }

  if (isLimitReached) {
    return (
      <Link href="/pricing">
        <div
          className="p-2 rounded-md border border-[#FF6B1A]/30 bg-[#FF6B1A]/10 text-[#FF6B1A] flex items-center justify-center cursor-pointer"
          title="Shortlist limit reached — upgrade to Pro"
        >
          <BookmarkPlus className="w-4 h-4" />
        </div>
      </Link>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg("");
    try {
      const result = await addToShortlist(playerId);
      if (result.success) {
        setSaved(true);
      } else if (result.upgradeRequired) {
        setErrorMsg("Limit reached");
      } else {
        setErrorMsg(result.error || "Failed");
      }
    } catch {
      setErrorMsg("Error");
    }
    setSaving(false);
  };

  return (
    <div className="flex flex-col gap-1">
      <Button
        variant="outline"
        size="icon"
        onClick={handleSave}
        disabled={saving}
        className="border-border text-muted-foreground hover:text-[#FF6B1A] hover:border-[#FF6B1A]"
        title="Save to shortlist"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookmarkPlus className="w-4 h-4" />}
      </Button>
      {errorMsg && <p className="text-[10px] text-red-400">{errorMsg}</p>}
    </div>
  );
}