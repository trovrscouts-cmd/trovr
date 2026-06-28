"use client";

import { useState } from "react";
import { updateShortlistStatus } from "@/app/actions/scout";
import { Loader2 } from "lucide-react";

export default function StatusUpdater({ shortlistId, currentStatus }: { shortlistId: string, currentStatus: string }) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIsUpdating(true);
    const result = await updateShortlistStatus(shortlistId, e.target.value);
    if (!result.success) {
      alert(result.error);
    }
    setIsUpdating(false);
  };

  return (
    <div className="relative w-full">
      <select 
        defaultValue={currentStatus}
        onChange={handleChange}
        disabled={isUpdating}
        className="w-full appearance-none bg-background border border-border text-sm rounded-md px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-accent text-white font-medium"
      >
        <option value="SAVED">Saved</option>
        <option value="CONTACTED">Contacted</option>
        <option value="INTERESTED">Interested</option>
        <option value="TRIAL">Invited to Trial</option>
        <option value="SIGNED">Signed</option>
      </select>
      {isUpdating && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-accent">
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
      )}
    </div>
  );
}
