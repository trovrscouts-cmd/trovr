import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Video,
  MapPin,
  Calendar,
  Activity,
  CheckCircle,
  Share2,
  Mail,
  Award
} from "lucide-react";
import { auth } from "@/auth";
import MessageButton from "@/components/player/MessageButton";
import { getEmbedUrl } from "@/lib/utils/youtube";
import MatchStatsTable from "@/components/player/MatchStatsTable";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import ReportButton from "@/components/ui/ReportButton";
import { getMatchLevelLabel, getMatchLevelColor } from "@/lib/matchLevels";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";
import Link from "next/link";
import IQScore from "@/components/ui/IQScore";
import { calculatePlayerIQ } from "@/lib/iqScore";
import VerifiedMatchBadge from "@/components/ui/VerifiedMatchBadge";

export default async function PublicPlayerProfile({
  params
}: {
  params: { id: string };
}) {
  const { id } = await params;
  const session = await auth();

  // Must be logged in to view any profile
  if (!session?.user?.id) {
    redirect(`/auth/signin?callbackUrl=/player/${id}`);
  }

  const isOwner = session.user.id === id;
  const viewerRole = (session.user as any).role as string;

    // Access control — who can view this player profile
  if (!isOwner) {
    if (viewerRole === "COACH") {
      // Coach can only view their accepted students
      const coachProfile = await prisma.coachProfile.findUnique({
        where: { userId: session.user.id }
      });

      if (coachProfile) {
        const isStudent = await prisma.coachStudent.findFirst({
          where: {
            coachId: coachProfile.id,
            playerId: id,
            status: "ACCEPTED"
          }
        });

        if (!isStudent) {
          redirect("/dashboard/coach");
        }
      }
    }

    if (viewerRole === "ACADEMY") {
      // Academy can only view their enrolled players
      const isEnrolled = await prisma.profile.findFirst({
        where: {
          userId: id,
          academyId: session.user.id
        }
      });

      if (!isEnrolled) {
        redirect("/dashboard/academy");
      }
    }

    // SCOUT and PLAYER (viewing other players) — allowed
    // No restriction for scouts, they can see all players
  }

  let scoutIsPro = true;
  if (session?.user?.id) {
    const sub = await getUserSubscription(session.user.id);
    scoutIsPro = sub.isPro;
  }

  const player = await prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      stats: { orderBy: { date: "desc" }, take: 10 },
      clips: { orderBy: { createdAt: "desc" }, take: 4 },
      achievements: { orderBy: { createdAt: "desc" } },
      endorsementsReceived: {
        where: { isPublic: true },
        include: {
          coach: {
            select: {
              name: true,
              image: true,
              coachProfile: {
                select: {
                  specialization: true,
                  isVerified: true
                }
              }
            }
          }
        }
      }
    }
  });

  if (!player || player.role !== "PLAYER") {
    notFound();
  }

  // Always show IQ score on public profile
  let viewerIsPro = false;
  let iqBreakdown: Awaited<ReturnType<typeof calculatePlayerIQ>> | null = null;

  if (session?.user?.id) {
    const viewerSub = await getUserSubscription(session.user.id);
    viewerIsPro = viewerSub.isPro;
  }

  if (player.trovIqScore === null || player.trovIqScore === undefined) {
    // Calculate if not yet stored
    const iq = await calculatePlayerIQ(id);
    (player as any).trovIqScore = iq.total;

    if (viewerIsPro) {
      iqBreakdown = iq;
    }
  } else if (viewerIsPro) {
    iqBreakdown = await calculatePlayerIQ(id);
  }

  // Increment view count if not owner
  if (!isOwner) {
    await prisma.profile.update({
      where: { userId: id },
      data: { views: { increment: 1 } }
    });
  }

  const {
    profile,
    stats,
    clips,
    achievements,
    endorsementsReceived
  } = player;

  // Aggregate Stats
  const totalMatches = stats.length;
  const totalRuns = stats.reduce(
    (sum, s) => sum + (s.runsScored || 0),
    0
  );

  const totalWickets = stats.reduce(
    (sum, s) => sum + (s.wickets || 0),
    0
  );

  let academyUser = null;
  if (profile?.academyId) {
    academyUser = await prisma.user.findUnique({
      where: { id: profile.academyId },
      include: { profile: true }
    });
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Cover Photo Area */}
      <div className="w-full h-64 md:h-80 bg-muted relative">
        {profile?.coverPhoto ? (
          <img
            src={profile.coverPhoto}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/80 to-accent/80 flex items-center justify-center">
            <Trophy className="w-24 h-24 text-white/20" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent"></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 items-end md:items-center justify-between mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 w-full">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-background bg-card overflow-hidden shadow-xl flex-shrink-0">
              {player.image ? (
                <img
                  src={player.image}
                  alt={player.name || "Player"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center text-4xl font-bold text-muted-foreground">
                  {player.name?.charAt(0) || "P"}
                </div>
              )}
            </div>

            <div className="flex-1 text-center md:text-left mb-2 md:mb-4">
              <h1 className="text-3xl md:text-4xl font-heading font-bold text-white flex items-center justify-center md:justify-start gap-2">
                {player.name}
              </h1>

              {(player as any).trovIqScore !== null &&
                (player as any).trovIqScore !== undefined && (
                  <div className="mt-2">
                    <IQScore
                      score={(player as any).trovIqScore}
                      size="md"
                      showBreakdown={viewerIsPro}
                      breakdown={iqBreakdown}
                      isPro={viewerIsPro}
                    />
                  </div>
                )}

              <VerifiedBadges
                isVerified={profile?.isVerified}
                academyVerified={profile?.academyVerified}
                role={player.role || undefined}
              />

              {(profile as any)?.highestMatchLevel && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${getMatchLevelColor(
                    (profile as any).highestMatchLevel
                  )}`}
                >
                  {(profile as any).highestLevelVerified ? "✓ " : ""}
                  {getMatchLevelLabel(
                    (profile as any).highestMatchLevel
                  )}
                  {!(profile as any).highestLevelVerified &&
                  (profile as any).highestLevelProofUrl
                    ? " (Pending)"
                    : ""}
                </span>
              )}

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2 text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />{" "}
                  {profile?.city || "Unknown"},{" "}
                  {profile?.state || "Location"}
                </span>

                <span>•</span>

                <span className="flex items-center gap-1 capitalize">
                  <Activity className="w-4 h-4" />{" "}
                  {profile?.playerRole?.replace("_", " ").toLowerCase() ||
                    "Cricketer"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end w-full md:w-auto mt-4 md:mt-0">
            <div className="flex gap-3 justify-center">
              {isOwner ? (
                <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold">
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button variant="secondary" className="gap-2">
                    <Share2 className="w-4 h-4" /> Share
                  </Button>
                  <MessageButton
                    recipientId={player.id}
                    recipientName={player.name || "Player"}
                  />
                </>
              )}
            </div>

            {!isOwner && (
              <div className="flex items-center gap-3 mt-3">
                <ReportButton
                  reportedUserId={player.id}
                  reportedUserName={player.name || "this user"}
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-white text-lg">About</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                  {profile?.bio || "This player hasn't added a bio yet."}
                </p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Batting Style
                    </p>

                    <p className="font-semibold text-white capitalize">
                      {profile?.battingStyle
                        ?.replace("_", " ")
                        .toLowerCase() || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Bowling Style
                    </p>

                    <p className="font-semibold text-white capitalize">
                      {profile?.bowlingStyle
                        ?.replace("_", " ")
                        .toLowerCase() || "-"}
                    </p>
                  </div>

                  {profile?.bowlingSpeedKmh && (
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Avg Speed
                      </p>

                      <p className="font-semibold text-white">
                        {profile.bowlingSpeedKmh} km/h
                      </p>
                    </div>
                  )}

                  {profile?.dob && (
                    <div>
                      <p className="text-xs text-muted-foreground">Age</p>
                      <p className="font-semibold text-white">
                        {Math.floor(
                          (new Date().getTime() -
                            new Date(profile.dob).getTime()) /
                            3.15576e10
                        )}{" "}
                        yrs
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Coach Endorsements */}
            {endorsementsReceived?.length > 0 && (
              <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FF6B1A]" /> Coach Endorsements
                </h3>

                <div className="space-y-3">
                  {endorsementsReceived.map((e: any) => (
                    <div
                      key={e.id}
                      className="bg-[#0D1F0F] rounded-xl p-4 border border-[#1E3320]"
                    >
                      <p className="text-[#C8D5C9] text-sm leading-relaxed italic">
                        "{e.content}"
                      </p>

                      <div className="flex items-center gap-2 mt-3">
                        <div className="w-7 h-7 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {e.coach.image ? (
                            <img
                              src={e.coach.image}
                              className="w-full h-full object-cover"
                              alt=""
                            />
                          ) : (
                            e.coach.name?.charAt(0)
                          )}
                        </div>

                        <div>
                          <p className="text-white text-xs font-bold">
                            {e.coach.name}
                          </p>

                          <p className="text-[#8B949E] text-[10px]">
                            {e.coach.coachProfile?.specialization ||
                              "Cricket Coach"}
                            {e.coach.coachProfile?.isVerified
                              ? " · ✓ Verified"
                              : ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {academyUser && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-white text-lg">
                    Trains At
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                      {academyUser.image ? (
                        <img
                          src={academyUser.image}
                          alt={academyUser.name || "Academy"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-muted-foreground bg-white/5">
                          {academyUser.name?.charAt(0) || "A"}
                        </div>
                      )}
                    </div>

                    <div>
                      <a
                        href={`/player/${academyUser.id}`}
                        className="font-bold text-white hover:text-accent transition-colors"
                      >
                        {academyUser.name}
                      </a>

                      <p className="text-xs text-muted-foreground">
                        {academyUser.profile?.city || "Unknown"},{" "}
                        {academyUser.profile?.state || "Location"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-white text-lg">
                  Career Overview
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Matches Played
                    </span>
                    <span className="font-bold text-white">
                      {totalMatches}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Total Runs
                    </span>
                    <span className="font-bold text-white">
                      {totalRuns}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Total Wickets
                    </span>
                    <span className="font-bold text-white">
                      {totalWickets}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {achievements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-white text-lg">
                    Achievements
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {achievements.map(a => (
                      <Badge
                        key={a.id}
                        variant="secondary"
                        className="bg-accent/10 text-accent hover:bg-accent/20 px-3 py-1"
                      >
                        {a.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* Highlights Section */}
            <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-heading font-bold text-white flex items-center gap-2">
                  <Video className="w-6 h-6 text-accent" /> Video Highlights
                </h2>
              </div>

              {clips.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(scoutIsPro
                      ? clips
                      : clips.slice(
                          0,
                          FREE_LIMITS.scout.maxClipsPerPlayer || 2
                        )
                    ).map(clip => (
                      <Card
                        key={clip.id}
                        className="overflow-hidden bg-card/50"
                      >
                        <div className="aspect-video bg-muted">
                          <iframe
                            src={getEmbedUrl(clip.url)}
                            className="w-full h-full border-0"
                            allowFullScreen
                          />
                        </div>

                        <div className="p-4">
                          <h3 className="font-semibold text-white mb-1">
                            {clip.title}
                          </h3>

                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {clip.description}
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {!scoutIsPro && clips.length > 2 && (
                    <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-xl p-4 flex items-center justify-between mt-4">
                      <div>
                        <p className="text-white font-bold text-sm">
                          {clips.length - 2} more clips available
                        </p>

                        <p className="text-[#8B949E] text-xs mt-0.5">
                          Upgrade to Pro to view all player clips
                        </p>
                      </div>

                      <Link
                        href="/pricing"
                        className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg whitespace-nowrap"
                      >
                        Upgrade →
                      </Link>
                    </div>
                  )}
                </>
              ) : (
                <Card className="border-dashed bg-muted/20">
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <Video className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No highlights uploaded yet.</p>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* Recent Matches Section */}
            <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-heading font-bold text-white flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-accent" /> Recent Matches
                </h2>
              </div>

              {stats.length > 0 ? (
                <>
                  <div className="flex items-center gap-2 mb-4 text-sm">
                    <VerifiedMatchBadge verified={true} size="sm" />
                    <span className="text-[#8B949E]">
                      {stats.filter((s: any) => s.scorecardVerified).length} of{" "}
                      {stats.length} matches AI-verified
                    </span>
                  </div>

                  <Card>
                    <CardContent className="p-0">
                      <MatchStatsTable stats={stats} />
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="border-dashed bg-muted/20">
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No match statistics recorded yet.</p>
                  </CardContent>
                </Card>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}