import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  MapPin,
  Activity,
  Star,
  Eye,
  Mail,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import ShortlistButton from "./ShortlistButton";
import BackButton from "@/components/ui/BackButton";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import { requireActiveAccount } from "@/lib/checkAccountStatus";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";
import { Zap } from "lucide-react";
import IQScore from "@/components/ui/IQScore";

export default async function ScoutDiscoverPage({
  searchParams,
}: {
  searchParams: {
    role?: string;
    state?: string;
    search?: string;
    verifiedOnly?: string;
  };
}) {
  const { session, userId } = await requireActiveAccount();
  const { role, state, search, verifiedOnly: verifiedOnlyParam } =
    await searchParams;

  const sub = await getUserSubscription(userId);
  const verifiedOnly = sub.isPro && verifiedOnlyParam === "true";

  // Build the Prisma query
  const whereClause: any = {
    role: "PLAYER",
    ...(verifiedOnly
      ? {
          stats: {
            some: {
              scorecardVerified: true,
            },
          },
        }
      : {}),
  };

  if (search) {
    whereClause.name = { contains: search };
  }

  if (role || state) {
    whereClause.profile = {};
    if (role) whereClause.profile.playerRole = role;
    if (state) whereClause.profile.state = { contains: state };
  }

  const [players, shortlistedPlayerIds] = await Promise.all([
    prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        image: true,
        trovIqScore: true,
        trovIqIsProvisional: true,
        role: true,
        profile: {
          select: {
            playerRole: true,
            battingStyle: true,
            bowlingStyle: true,
            bowlingSpeedKmh: true,
            state: true,
            city: true,
            dob: true,
            isVerified: true,
            academyVerified: true,
            coverPhoto: true,
            boostedUntil: true,
          },
        },
        stats: {
          select: {
            runsScored: true,
            wickets: true,
            scorecardVerified: true,
            matchType: true,
            matchLevel: true,
          },
        },
      },
      take: 50,
    }),

    prisma.scoutShortlist.findMany({
      where: { scoutId: userId },
      select: { playerId: true, status: true },
    }),
  ]);

  const shortlistMap = new Map(
    shortlistedPlayerIds.map((s) => [s.playerId, s.status])
  );

  const shortlistCount = shortlistedPlayerIds.length;
  const isAtShortlistLimit =
    sub.isFree && shortlistCount >= FREE_LIMITS.scout.maxShortlist;

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <BackButton />

      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">
          Discover Talent
        </h1>
        <p className="text-muted-foreground">
          Find the next generation of cricket stars.
        </p>
      </div>

      {sub.isFree && (
        <div
          className={`rounded-xl p-3 flex items-center justify-between border ${
            isAtShortlistLimit
              ? "bg-red-500/10 border-red-500/30"
              : "bg-[#152018] border-[#1E3320]"
          }`}
        >
          <div>
            <p
              className={`text-sm font-bold ${
                isAtShortlistLimit ? "text-red-400" : "text-white"
              }`}
            >
              {isAtShortlistLimit
                ? "Shortlist full — upgrade to add more players"
                : `${shortlistCount} / ${FREE_LIMITS.scout.maxShortlist} shortlist slots used`}
            </p>

            <p className="text-xs text-[#8B949E] mt-0.5">
              {isAtShortlistLimit
                ? "Pro gives you unlimited shortlist slots"
                : `${
                    FREE_LIMITS.scout.maxShortlist - shortlistCount
                  } slots remaining on free plan`}
            </p>
          </div>

          {isAtShortlistLimit && (
            <Link
              href="/pricing"
              className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg whitespace-nowrap"
            >
              Upgrade →
            </Link>
          )}
        </div>
      )}

      {/* Search and Filters */}
      <Card className="bg-card/50 border-border">
        <CardContent className="p-4">
          <form
            className="flex flex-col md:flex-row gap-4"
            action="/dashboard/scout/discover"
            method="GET"
          >
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />

              <Input
                name="search"
                placeholder="Search by player name..."
                className="pl-9 bg-background"
                defaultValue={search || ""}
              />
            </div>

            <select
              name="role"
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              defaultValue={role || ""}
            >
              <option value="">All Roles</option>
              <option value="BATSMAN">Batsman</option>
              <option value="BOWLER">Bowler</option>
              <option value="ALL_ROUNDER">All Rounder</option>
              <option value="WICKET_KEEPER">Wicket Keeper</option>
            </select>

            <Input
              name="state"
              placeholder="State/Location"
              className="md:w-48 bg-background"
              defaultValue={state || ""}
            />

            <Button
              type="submit"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8"
            >
              Search
            </Button>

            {(search || role || state) && (
              <Link href="/dashboard/scout/discover">
                <Button variant="ghost" className="text-muted-foreground">
                  Clear
                </Button>
              </Link>
            )}

            {sub.isPro ? (
              <label className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border border-[#1E3320] hover:border-[#22C55E]/50 transition-colors">
                <input
                  type="checkbox"
                  name="verifiedOnly"
                  value="true"
                  defaultChecked={verifiedOnly}
                  onChange={(e) => {
                    const url = new URL(window.location.href);

                    if (e.target.checked) {
                      url.searchParams.set("verifiedOnly", "true");
                    } else {
                      url.searchParams.delete("verifiedOnly");
                    }

                    window.location.href = url.toString();
                  }}
                  className="w-4 h-4 accent-[#22C55E]"
                />

                <span className="text-white text-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                  Verified stats only
                </span>
              </label>
            ) : (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1E3320] opacity-50 cursor-not-allowed"
                title="Pro Scout feature"
              >
                <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                <span className="text-[#8B949E] text-sm">
                  Verified only (Pro)
                </span>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Player Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {players.map((player) => {
          const profile = player.profile;
          const stats = player.stats || [];
          const matchCount = stats.length;

          const totalRuns = stats.reduce(
            (sum, s) => sum + (s.runsScored || 0),
            0
          );

          const totalWickets = stats.reduce(
            (sum, s) => sum + (s.wickets || 0),
            0
          );

          const shortlistStatus = shortlistMap.get(player.id);
          const isShortlisted = !!shortlistStatus;

          return (
            <div
              key={player.id}
              className="group relative bg-[#152018] border border-[#1E3320] rounded-2xl overflow-hidden hover:border-[#FF6B1A]/50 transition-all duration-200 hover:shadow-lg hover:shadow-[#FF6B1A]/5 flex flex-col"
            >
              {/* Shortlist status badge */}
              {isShortlisted && (
                <div className="absolute top-3 left-3 z-20 px-2 py-0.5 bg-[#FF6B1A] text-white text-[10px] font-bold rounded-full">
                  {shortlistStatus === "SAVED"
                    ? "Saved"
                    : shortlistStatus === "CONTACTED"
                    ? "Contacted"
                    : shortlistStatus === "TRIAL"
                    ? "Trial"
                    : shortlistStatus === "SIGNED"
                    ? "Signed ✓"
                    : "Shortlisted"}
                </div>
              )}

              {/* Cover + Avatar */}
              <div className="relative h-20 flex-shrink-0">
                {profile?.coverPhoto ? (
                  <img
                    src={profile.coverPhoto}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#1A5C38] to-[#0D1F0F]" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#152018] via-transparent to-transparent" />

                {/* Avatar */}
                <div className="absolute -bottom-6 left-4 w-14 h-14 rounded-xl border-2 border-[#152018] bg-[#0D1F0F] overflow-hidden flex-shrink-0">
                  {player.image ? (
                    <img
                      src={player.image}
                      alt={player.name || ""}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg font-black text-[#FF6B1A]">
                      {player.name?.charAt(0) || "P"}
                    </div>
                  )}
                </div>

                {/* IQ Score top-right */}
                {player.trovIqScore && (
                  <div className="absolute bottom-2 right-3">
                    <IQScore
                      score={player.trovIqScore}
                      size="xs"
                      showLabel={false}
                      isProvisional={player.trovIqIsProvisional}
                    />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="pt-8 pb-4 px-4 flex flex-col gap-3 flex-1">
                {/* Name + badges */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white text-base leading-tight truncate">
                      {player.name}
                    </h3>

                    <ShortlistButton
                      playerId={player.id}
                      isShortlisted={isShortlisted}
                      isLimitReached={
                        isAtShortlistLimit && !isShortlisted
                      }
                    />
                  </div>

                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <VerifiedBadges
                      isVerified={profile?.isVerified}
                      academyVerified={profile?.academyVerified}
                      role="PLAYER"
                    />
                  </div>

                  <div className="flex items-center gap-3 mt-1.5 text-xs text-[#8B949E]">
                    <span className="capitalize flex items-center gap-1">
                      <Activity className="w-3 h-3 flex-shrink-0" />
                      {profile?.playerRole?.replace("_", " ").toLowerCase() ||
                        "Player"}
                    </span>

                    {(profile?.city || profile?.state) && (
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        {profile?.city || profile?.state}
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="bg-[#0D1F0F] rounded-lg py-2 px-1">
                    <p className="text-white font-black text-base">
                      {matchCount}
                    </p>
                    <p className="text-[#8B949E] text-[9px] uppercase tracking-wide">
                      Matches
                    </p>
                  </div>

                  <div className="bg-[#0D1F0F] rounded-lg py-2 px-1">
                    <p className="text-white font-black text-base">
                      {totalRuns}
                    </p>
                    <p className="text-[#8B949E] text-[9px] uppercase tracking-wide">
                      Runs
                    </p>
                  </div>

                  <div className="bg-[#0D1F0F] rounded-lg py-2 px-1">
                    <p className="text-white font-black text-base">
                      {totalWickets}
                    </p>
                    <p className="text-[#8B949E] text-[9px] uppercase tracking-wide">
                      Wickets
                    </p>
                  </div>
                </div>

                {/* IQ Score label if no score on cover */}
                {player.trovIqScore && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#8B949E] text-xs">
                      Trovr IQ
                    </span>

                    <IQScore
                      score={player.trovIqScore}
                      size="xs"
                      showLabel={true}
                      isProvisional={player.trovIqIsProvisional}
                    />
                  </div>
                )}

                {/* Verified match count */}
                {stats.filter((s: any) => s.scorecardVerified).length > 0 && (
                  <div className="flex items-center gap-1 text-[10px] text-[#22C55E]">
                    <ShieldCheck className="w-3 h-3" />
                    {stats.filter((s: any) => s.scorecardVerified).length}{" "}
                    verified{" "}
                    {stats.filter((s: any) => s.scorecardVerified).length ===
                    1
                      ? "match"
                      : "matches"}
                  </div>
                )}

                {/* View Profile button */}
                <Link
                  href={`/player/${player.id}`}
                  className="mt-auto w-full py-2.5 bg-[#0D1F0F] hover:bg-[#FF6B1A]/10 border border-[#1E3320] hover:border-[#FF6B1A]/40 text-[#8B949E] hover:text-[#FF6B1A] text-sm font-medium rounded-xl text-center transition-all flex items-center justify-center gap-1.5"
                >
                  View Profile{" "}
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}

        {players.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground flex flex-col items-center justify-center">
            <Search className="w-12 h-12 mb-4 opacity-20" />

            <p className="text-lg">
              No players found matching your criteria.
            </p>

            <p className="text-sm mt-1">
              Try adjusting your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}