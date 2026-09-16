import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Mail, MapPin, Activity } from "lucide-react";
import Link from "next/link";
import StatusUpdater from "./StatusUpdater";
import BackButton from "@/components/ui/BackButton";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import { requireActiveAccount } from "@/lib/checkAccountStatus";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";


export default async function ScoutShortlistPage() {
  const { session, userId } = await requireActiveAccount();
  const scoutId = userId;

  const shortlists = await prisma.scoutShortlist.findMany({
    where: { scoutId },
    include: {
      player: {
        include: {
          profile: true,
          stats: true
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  const shortlistEntries = shortlists;
  const sub = await getUserSubscription(userId);
  const isAtShortlistLimit = sub.isFree && shortlistEntries.length >= FREE_LIMITS.scout.maxShortlist;

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">My Shortlist</h1>
        <p className="text-muted-foreground">Manage the players you are tracking.</p>
      </div>

      {sub.isFree && (
        <div className={`rounded-xl p-3 flex items-center justify-between border ${
          isAtShortlistLimit
            ? "bg-red-500/10 border-red-500/30"
            : "bg-[#152018] border-[#1E3320]"
        }`}>
          <div>
            <p className={`text-sm font-bold ${isAtShortlistLimit ? "text-red-400" : "text-white"}`}>
              {isAtShortlistLimit
                ? `Shortlist full (${FREE_LIMITS.scout.maxShortlist}/${FREE_LIMITS.scout.maxShortlist})`
                : `${shortlistEntries.length} / ${FREE_LIMITS.scout.maxShortlist} shortlist slots used`}
            </p>
            <p className="text-xs text-[#8B949E] mt-0.5">
              {isAtShortlistLimit
                ? "Upgrade to Pro for unlimited shortlisting"
                : `${FREE_LIMITS.scout.maxShortlist - shortlistEntries.length} slots remaining`}
            </p>
          </div>
          {isAtShortlistLimit && (
            <Link href="/pricing" className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg whitespace-nowrap">
              Upgrade →
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {shortlists.map(shortlist => {
          const player = shortlist.player;
          const profile = player.profile;
          
          return (
            <Card key={shortlist.id} className="overflow-hidden border-border bg-card hover:border-accent/50 transition-colors">
              <div className="flex flex-col md:flex-row">
                {/* Player Info */}
                <div className="p-6 flex items-center gap-6 flex-1 border-b md:border-b-0 md:border-r border-border">
                  <div className="w-16 h-16 rounded-full border-2 border-background bg-muted overflow-hidden flex-shrink-0">
                    {player.image ? (
                      <img src={player.image} alt={player.name || "Player"} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl font-bold text-muted-foreground">
                        {player.name?.charAt(0) || "P"}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-xl text-white">
                        <Link href={`/player/${player.id}`} className="hover:text-accent transition-colors">
                          {player.name}
                        </Link>
                      </h3>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        shortlist.status === "SIGNED" ? "bg-[#22C55E]/20 text-[#22C55E]" :
                        shortlist.status === "TRIAL" ? "bg-[#F5C842]/20 text-[#F5C842]" :
                        shortlist.status === "INTERESTED" ? "bg-[#378ADD]/20 text-[#378ADD]" :
                        shortlist.status === "CONTACTED" ? "bg-[#FF6B1A]/20 text-[#FF6B1A]" :
                        "bg-[#8B949E]/20 text-[#8B949E]"
                      }`}>
                        {shortlist.status}
                      </span>
                    </div>
                    <VerifiedBadges isVerified={profile?.isVerified} academyVerified={profile?.academyVerified} role="PLAYER" />
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1 capitalize"><Activity className="w-3 h-3"/> {profile?.playerRole?.replace("_", " ").toLowerCase() || "Player"}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> {profile?.state || "Unknown"}</span>
                    </div>
                  </div>
                </div>

                {/* Status and Actions */}
                <div className="p-6 flex flex-col sm:flex-row items-center gap-4 bg-muted/10 md:w-1/3">
                  <div className="flex-1 w-full">
                    <StatusUpdater shortlistId={shortlist.id} currentStatus={shortlist.status} />
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Link href={`/dashboard/scout/inbox?startWith=${player.id}`}>
                      <button className="flex-1 sm:flex-none p-2 rounded-md border border-border text-muted-foreground hover:text-white hover:border-white transition-colors flex items-center justify-center" title="Message this player">
                        <Mail className="w-4 h-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}

        {shortlists.length === 0 && (
          <Card className="border-dashed bg-muted/20">
            <CardContent className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <Users className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg">Your shortlist is empty.</p>
              <p className="text-sm mt-1 mb-4">Go to the Discover tab to find players.</p>
              <Link href="/dashboard/scout/discover" className="px-6 py-2 bg-accent text-accent-foreground font-bold rounded-md hover:bg-accent/90 transition-colors">
                Discover Players
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}