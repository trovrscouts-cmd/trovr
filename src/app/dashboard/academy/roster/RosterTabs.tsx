"use client";

import { useState } from "react";
import { Users, MapPin, Activity, CheckCircle, XCircle, Loader2, Clock } from "lucide-react";
import Link from "next/link";
import VerifiedBadges from "@/components/ui/VerifiedBadges";

export default function RosterTabs({
  verifiedPlayers,
  pendingPlayerRequests,
  verifiedCoaches,
  pendingCoaches
}: {
  verifiedPlayers: any[];
  pendingPlayerRequests: any[];
  verifiedCoaches: any[];
  pendingCoaches: any[];
}) {
  const [mainTab, setMainTab] = useState<"players" | "coaches">("players");
  const [actingId, setActingId] = useState<string | null>(null);

  const handlePlayerVerify = async (playerId: string, verify: boolean) => {
    setActingId(playerId);
    await fetch("/api/academy/verify-player", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, verify })
    });
    window.location.reload();
  };

  const handleCoachRespond = async (invitationId: string, action: "accept" | "decline") => {
    setActingId(invitationId);
    // Academy can revoke/manage; but acceptance technically comes from the coach.
    // This handles the academy revoking an accepted coach or canceling a pending invite.
    await fetch("/api/academy/manage-coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationId, action })
    });
    window.location.reload();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Main Tabs: Players / Coaches */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setMainTab("players")}
          className={`px-6 py-3 font-semibold transition-colors ${mainTab === "players" ? "text-accent border-b-2 border-accent" : "text-muted-foreground hover:text-white"}`}
        >
          Players ({verifiedPlayers.length + pendingPlayerRequests.length})
        </button>
        <button
          onClick={() => setMainTab("coaches")}
          className={`px-6 py-3 font-semibold transition-colors ${mainTab === "coaches" ? "text-accent border-b-2 border-accent" : "text-muted-foreground hover:text-white"}`}
        >
          Coaches ({verifiedCoaches.length + pendingCoaches.length})
        </button>
      </div>

      {/* PLAYERS TAB — two columns */}
      {mainTab === "players" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Verified column */}
          <div>
            <h3 className="text-[#22C55E] font-bold mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Verified Players ({verifiedPlayers.length})
            </h3>
            <div className="space-y-3">
              {verifiedPlayers.length === 0 ? (
                <p className="text-muted-foreground text-sm bg-muted/10 rounded-xl p-6 text-center border border-dashed border-border">No verified players yet.</p>
              ) : (
                verifiedPlayers.map(profile => {
                  const player = profile.user;
                  return (
                    <div key={player.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-muted overflow-hidden flex items-center justify-center text-sm font-bold text-muted-foreground flex-shrink-0">
                        {player.image ? <img src={player.image} className="w-full h-full object-cover" alt="" /> : player.name?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/player/${player.id}`} className="font-bold text-white hover:text-accent transition-colors truncate block">{player.name}</Link>
                        <p className="text-xs text-muted-foreground capitalize truncate">{profile.playerRole?.replace("_", " ").toLowerCase() || "Player"} · {profile.state}</p>
                      </div>
                      <button
                        onClick={() => handlePlayerVerify(player.id, false)}
                        disabled={actingId === player.id}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Remove verification"
                      >
                        {actingId === player.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Requests column */}
          <div>
            <h3 className="text-[#F5C842] font-bold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Requests ({pendingPlayerRequests.length})
            </h3>
            <div className="space-y-3">
              {pendingPlayerRequests.length === 0 ? (
                <p className="text-muted-foreground text-sm bg-muted/10 rounded-xl p-6 text-center border border-dashed border-border">No pending requests.</p>
              ) : (
                pendingPlayerRequests.map(profile => {
                  const player = profile.user;
                  return (
                    <div key={player.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-muted overflow-hidden flex items-center justify-center text-sm font-bold text-muted-foreground flex-shrink-0">
                        {player.image ? <img src={player.image} className="w-full h-full object-cover" alt="" /> : player.name?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/player/${player.id}`} className="font-bold text-white hover:text-accent transition-colors truncate block">{player.name}</Link>
                        <p className="text-xs text-muted-foreground capitalize truncate">{profile.playerRole?.replace("_", " ").toLowerCase() || "Player"} · {profile.state}</p>
                      </div>
                      <button
                        onClick={() => handlePlayerVerify(player.id, true)}
                        disabled={actingId === player.id}
                        className="px-3 py-1.5 bg-[#22C55E]/20 text-[#22C55E] rounded-lg text-xs font-bold hover:bg-[#22C55E]/30 transition-colors disabled:opacity-50"
                      >
                        {actingId === player.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Verify"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* COACHES TAB — two columns */}
      {mainTab === "coaches" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Verified column */}
          <div>
            <h3 className="text-[#22C55E] font-bold mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Verified Coaches ({verifiedCoaches.length})
            </h3>
            <div className="space-y-3">
              {verifiedCoaches.length === 0 ? (
                <p className="text-muted-foreground text-sm bg-muted/10 rounded-xl p-6 text-center border border-dashed border-border">No accepted coaches yet.</p>
              ) : (
                verifiedCoaches.map((rel: any) => {
                  const coach = rel.coach;
                  if (!coach) return null;
                  return (
                    <div key={rel.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-muted overflow-hidden flex items-center justify-center text-sm font-bold text-muted-foreground flex-shrink-0">
                        {coach.image ? <img src={coach.image} className="w-full h-full object-cover" alt="" /> : coach.name?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/coach-public/${coach.id}`} className="font-bold text-white hover:text-accent transition-colors truncate block">{coach.name}</Link>
                        <p className="text-xs text-muted-foreground truncate">{coach.coachProfile?.specialization || "Coach"}</p>
                      </div>
                      <Link href={`/coach-public/${coach.id}`} className="px-3 py-1.5 bg-muted/30 text-white rounded-lg text-xs font-bold hover:bg-muted/50">
                        View
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Pending column */}
          <div>
            <h3 className="text-[#F5C842] font-bold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Pending Invitations ({pendingCoaches.length})
            </h3>
            <div className="space-y-3">
              {pendingCoaches.length === 0 ? (
                <p className="text-muted-foreground text-sm bg-muted/10 rounded-xl p-6 text-center border border-dashed border-border">No pending invitations.</p>
              ) : (
                pendingCoaches.map((rel: any) => {
                  const coach = rel.coach;
                  if (!coach) return null;
                  return (
                    <div key={rel.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-muted overflow-hidden flex items-center justify-center text-sm font-bold text-muted-foreground flex-shrink-0">
                        {coach.image ? <img src={coach.image} className="w-full h-full object-cover" alt="" /> : coach.name?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white truncate">{coach.name}</p>
                        <p className="text-xs text-muted-foreground">Awaiting coach's response</p>
                      </div>
                      <button
                        onClick={() => handleCoachRespond(rel.id, "decline")}
                        disabled={actingId === rel.id}
                        className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/30 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
