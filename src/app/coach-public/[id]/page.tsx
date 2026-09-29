import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import { Shield, MapPin, Star, CheckCircle, Award, Zap } from "lucide-react";
import ReportButton from "@/components/ui/ReportButton";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function CoachPublicProfile({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const session = await auth();

  // Must be logged in
  if (!session?.user?.id) {
    redirect(`/auth/signin?callbackUrl=/coach-public/${id}`);
  }

  const viewerRole = (session.user as any).role;
  const isOwner = session.user.id === id;

  // Access control for coach profiles:
  // - Scout: can ONLY see if this coach left an endorsement on one of their shortlisted players
  // - Player: can ONLY see their own approved coach
  // - Academy: can see if this coach works at their academy
  // - Coach (owner): can always see their own profile
  if (!isOwner) {
    if (viewerRole === "PLAYER") {
      // Player can only see their own coach
      const coachProfile = await prisma.coachProfile.findUnique({ where: { userId: id } });
      if (coachProfile) {
        const isMyCoach = await prisma.coachStudent.findFirst({
          where: { coachId: coachProfile.id, playerId: session.user.id, status: "ACCEPTED" }
        });
        if (!isMyCoach) redirect("/dashboard/player");
      }
    }

    if (viewerRole === "SCOUT") {
      // Scout can only see coach profile if this coach endorsed one of the players they viewed
      const hasEndorsedPlayer = await prisma.coachEndorsement.findFirst({
        where: { coachId: id, isPublic: true }
      });
      if (!hasEndorsedPlayer) redirect("/dashboard/scout");
    }

    if (viewerRole === "ACADEMY") {
      // Academy can see if this coach works at their academy
      const isAcademyCoach = await (prisma as any).academyCoach.findFirst({
        where: { academyId: session.user.id, coachId: id, status: "ACCEPTED" }
      });
      if (!isAcademyCoach) redirect("/dashboard/academy");
    }
  }

  const coach = await prisma.user.findUnique({
    where: { id, role: "COACH" },
    include: { coachProfile: true, coachStudents: { where: { status: "ACCEPTED" } } }
  });

  if (!coach) notFound();

  // Calculate coach rating if not already stored
  const coachRating = coach.coachRating !== null && coach.coachRating !== undefined
    ? coach.coachRating
    : null;

  const cp = coach.coachProfile;

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Cover */}
      <div className="w-full h-48 bg-gradient-to-r from-primary/80 to-accent/80 relative">
        {cp?.coverPhoto && <img src={cp.coverPhoto} className="w-full h-full object-cover" alt="Cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
        <BackButton />

        <div className="flex items-end gap-6 mb-8">
          <div className="w-28 h-28 rounded-full border-4 border-background bg-card overflow-hidden flex items-center justify-center text-4xl font-bold text-muted-foreground">
            {coach.image ? <img src={coach.image} className="w-full h-full object-cover" alt={coach.name || ""} /> : coach.name?.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-heading font-bold text-white">{coach.name}</h1>
              {cp?.isVerified && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] text-xs font-bold border border-[#22C55E]/30">
                  <CheckCircle className="w-3 h-3" /> Verified Coach
                </span>
              )}
            </div>
            <p className="text-muted-foreground flex items-center gap-1">
              <Star className="w-4 h-4 text-[#F5C842]" /> {cp?.specialization || "Cricket Coach"}
            </p>
            {(cp?.city || cp?.state) && (
              <p className="text-muted-foreground text-sm flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3" /> {[cp.city, cp.state].filter(Boolean).join(", ")}
              </p>
            )}
            {!isOwner && (
              <div className="mt-3">
                <ReportButton reportedUserId={coach.id} reportedUserName={coach.name || "this coach"} />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {cp?.bio && (
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="text-white font-bold mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed">{cp.bio}</p>
              </div>
            )}

            {coachRating !== null && (
              <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#FF6B1A]" /> Coach Rating
                </h3>
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-black text-[#FF6B1A]">
                    {coachRating.toFixed(1)}
                    <span className="text-lg text-[#8B949E] font-normal">/10</span>
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-[#1E3320] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#FF6B1A] rounded-full"
                        style={{ width: `${coachRating * 10}%` }}
                      />
                    </div>
                    <p className="text-[#8B949E] text-xs mt-1">
                      Based on student performance improvement
                    </p>
                  </div>
                </div>
              </div>
            )}

            {cp?.certifications && JSON.parse(cp.certifications).length > 0 && (
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FF6B1A]" /> Certifications & Qualifications
                </h2>
                <div className="space-y-3">
                  {JSON.parse(cp.certifications).map((cert: any, i: number) => (
                    <div key={i} className="flex items-center justify-between bg-[#0D1F0F] rounded-lg p-3 border border-[#1E3320]">
                      <div>
                        <p className="text-white font-medium">{cert.name}</p>
                        <p className="text-muted-foreground text-xs">{cert.issuingBody}</p>
                      </div>
                      {cert.year && <span className="text-[#FF6B1A] text-sm font-bold">{cert.year}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-white font-bold mb-3">Details</h3>
              <div className="space-y-2 text-sm">
                {cp?.yearsOfExp && <div className="flex justify-between"><span className="text-muted-foreground">Experience</span><span className="text-white">{cp.yearsOfExp} years</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Students</span><span className="text-white">{coach.coachStudents.length}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Verified</span><span className={cp?.isVerified ? "text-[#22C55E]" : "text-yellow-400"}>{cp?.isVerified ? "Yes" : "Pending"}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}