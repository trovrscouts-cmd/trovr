"use client";

import { useState } from "react";
import { updateRosterStatus } from "@/app/actions/academy";
import { Loader2 } from "lucide-react";

export default function StatusUpdater({ rosterId, currentStatus }: { rosterId: string, currentStatus: string }) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIsUpdating(true);
    const result = await updateRosterStatus(rosterId, e.target.value);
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
        <option value="INVITED">Invited</option>
        <option value="ACCEPTED">Accepted</option>
        <option value="REJECTED">Rejected</option>
      </select>
      {isUpdating && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-accent">
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
      )}
    </div>
  );
}
