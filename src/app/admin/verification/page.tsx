import { prisma } from "@/lib/prisma";
import VerifyButton from "./VerifyButton";
import LevelVerifyButton from "./LevelVerifyButton";
import IdProofModal from "@/components/ui/IdProofModal";

export default async function VerificationPage() {
  const pending = await prisma.profile.findMany({
    where: { verificationStatus: "PENDING" },
    include: { user: true },
  });

  const pendingCoaches = await prisma.coachProfile.findMany({
    where: { verificationStatus: "PENDING" },
    include: { user: { include: { profile: true } } }
  });

  // Add to the queries:
  const pendingLevelVerifications = await prisma.profile.findMany({
    where: {
      highestLevelProofUrl: { not: null },
      highestLevelVerified: false,
      highestMatchLevel: {
        in: ["DISTRICT", "STATE", "NATIONAL", "INTERNATIONAL"]
      }
    },
    include: { user: true }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Pending Verifications</h1>

      {pending.length === 0 ? (
        <div className="bg-white/5 rounded-xl p-12 text-center text-white/40">
          <p className="text-2xl mb-2">✅</p>
          <p>All caught up — no pending verifications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((profile: any) => (
            <div
              key={profile.id}
              className="bg-white/5 border border-white/10 rounded-xl p-5 flex items-center gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-white">{profile.user.name}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60 capitalize">
                    {profile.user.role?.toLowerCase()}
                  </span>
                </div>

                <p className="text-white/50 text-sm mt-0.5">
                  {profile.user.email}
                </p>

                {profile.organization && (
                  <p className="text-white/40 text-xs mt-1">
                    Org: {profile.organization}
                  </p>
                )}

                {profile.idProof && (
                  <a
                    href={profile.idProof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FF6B1A] text-xs underline mt-1 inline-block"
                  >
                    View ID Proof →
                  </a>
                )}
              </div>

              <div className="flex gap-2">
                <VerifyButton profileId={profile.id} action="approve" />
                <VerifyButton profileId={profile.id} action="reject" />
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingCoaches.length > 0 && (
        <>
          <h2 className="text-2xl font-bold text-white mt-12 mb-4">
            Pending Coach Verifications
          </h2>

          <div className="space-y-3">
            {pendingCoaches.map((coachProfile: any) => {
              // Note: VerifyButton needs to handle coach profiles.
              // We can pass the user's primary profileId so the API processes it,
              // because the API expects profileId.
              // We should pass coachProfile.user.profile.id
              const profileId = coachProfile.user.profile?.id;

              if (!profileId) return null;

              return (
                <div
                  key={coachProfile.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-5 flex items-center gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-white">
                        {coachProfile.user.name}
                      </p>

                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60 capitalize">
                        coach
                      </span>
                    </div>

                    <p className="text-white/50 text-sm mt-0.5">
                      {coachProfile.user.email}
                    </p>

                    {coachProfile.specialization && (
                      <p className="text-white/40 text-xs mt-1">
                        Specialization: {coachProfile.specialization}
                      </p>
                    )}

                    {coachProfile.idProof && (
                      <a
                        href={coachProfile.idProof}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF6B1A] text-xs underline mt-1 inline-block"
                      >
                        View ID Proof/Certificate →
                      </a>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <VerifyButton
                      profileId={profileId}
                      action="approve"
                    />
                    <VerifyButton
                      profileId={profileId}
                      action="reject"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Player Level Verifications */}
      {pendingLevelVerifications.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-white mb-4">
            Player Level Proofs
            <span className="ml-2 px-2 py-0.5 bg-[#FF6B1A] text-white text-xs rounded-full font-bold">
              {pendingLevelVerifications.length}
            </span>
          </h2>

          <div className="space-y-3">
            {pendingLevelVerifications.map((profile: any) => (
              <div
                key={profile.id}
                className="bg-white/5 border border-white/10 rounded-xl p-5 flex items-center gap-4"
              >
                <div className="flex-1">
                  <p className="font-bold text-white">
                    {profile.user.name}
                  </p>

                  <p className="text-white/60 text-sm">
                    {profile.user.email}
                  </p>

                  <p className="text-[#FF6B1A] text-sm mt-1 font-medium">
                    Claiming: {profile.highestMatchLevel} level
                  </p>

                  {profile.highestLevelProofUrl && (
                    <div className="mt-2">
                      <IdProofModal
                        url={profile.highestLevelProofUrl || ""}
                        label="View Proof Document"
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <LevelVerifyButton
                    profileId={profile.id}
                    action="approve"
                  />
                  <LevelVerifyButton
                    profileId={profile.id}
                    action="reject"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}