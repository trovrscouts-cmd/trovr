import { prisma } from "@/lib/prisma";
import BackButton from "@/components/ui/BackButton";
import RosterTabs from "./RosterTabs";
import { requireAcademySubscription } from "@/lib/checkAccountStatus";
import ExportButton from "./ExportButton";
import { getUserSubscription } from "@/lib/subscription";

export default async function AcademyRosterPage() {
  const { userId } = await requireAcademySubscription();

  const sub = await getUserSubscription(userId);

  const academyId = userId;

  // === PLAYERS ===
  // Verified players: self-enrolled AND academyVerified = true
  const verifiedPlayers = await prisma.profile.findMany({
    where: { academyId, academyVerified: true },
    include: { user: { include: { profile: true, stats: true } } }
  });

  // Pending player requests: self-enrolled but NOT yet verified
  const pendingPlayerRequests = await prisma.profile.findMany({
    where: { academyId, academyVerified: false },
    include: { user: { include: { profile: true, stats: true } } }
  });

  // === COACHES === (using the separate AcademyCoach model — NOT Profile.academyId)
  const coachRelationsRaw = await (prisma as any).academyCoach.findMany({
    where: { academyId }
  });

  const coachIds = coachRelationsRaw.map((c: any) => c.coachId);
  const coachUsers = await prisma.user.findMany({
    where: { id: { in: coachIds } },
    include: { coachProfile: true }
  });

  const coachRelations = coachRelationsRaw.map((rel: any) => ({
    ...rel,
    coach: coachUsers.find(c => c.id === rel.coachId)
  }));

  const verifiedCoaches = coachRelations.filter((c: any) => c.status === "ACCEPTED");
  const pendingCoaches = coachRelations.filter((c: any) => c.status === "PENDING");

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <BackButton />
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold mb-2 text-white">Academy Roster</h1>
          <p className="text-muted-foreground">Manage your players and coaching staff.</p>
        </div>
        <ExportButton isPro={sub.isPro} />
      </div>

      <RosterTabs
        verifiedPlayers={verifiedPlayers}
        pendingPlayerRequests={pendingPlayerRequests}
        verifiedCoaches={verifiedCoaches}
        pendingCoaches={pendingCoaches}
      />
    </div>
  );
}