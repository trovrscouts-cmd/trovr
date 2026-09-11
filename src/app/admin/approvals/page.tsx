import { prisma } from "@/lib/prisma";
import ApprovalButton from "./ApprovalButton";

export default async function AdminApprovalsPage() {
  const pendingUsers = await prisma.user.findMany({
    where: {
      accountStatus: "PENDING_APPROVAL",
      role: { in: ["SCOUT", "COACH"] }
    },
    include: { profile: true, coachProfile: true },
    orderBy: { createdAt: "asc" }
  });

  const recentlyActioned = await prisma.user.findMany({
    where: {
      accountStatus: { in: ["ACTIVE", "REJECTED"] },
      role: { in: ["SCOUT", "COACH"] }
    },
    orderBy: { updatedAt: "desc" },
    take: 10
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Account Approvals</h1>
        <p className="text-white/40 mt-1">
          Review and approve scout and coach applications.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          Pending Review
          {pendingUsers.length > 0 && (
            <span className="px-2.5 py-0.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-full">
              {pendingUsers.length}
            </span>
          )}
        </h2>

        {pendingUsers.length === 0 ? (
          <div className="bg-white/5 rounded-xl p-12 text-center text-white/40">
            <p className="text-3xl mb-2">✅</p>
            <p>No pending applications</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingUsers.map(user => (
              <div key={user.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <div className="flex-1 space-y-3">

                    {/* Name and role */}
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="font-bold text-white text-xl">{user.name || "No name"}</p>
                      <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                        user.role === "SCOUT"
                          ? "bg-[#378ADD]/20 text-[#378ADD]"
                          : "bg-[#FF6B1A]/20 text-[#FF6B1A]"
                      }`}>
                        {user.role}
                      </span>
                    </div>

                    {/* Details grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-white/40 text-xs">Email</p>
                        <p className="text-white">{user.email}</p>
                      </div>
                      {user.phone && (
                        <div>
                          <p className="text-white/40 text-xs">Phone</p>
                          <p className="text-white">{user.phone}</p>
                        </div>
                      )}
                      {user.organization && (
                        <div>
                          <p className="text-white/40 text-xs">Organization</p>
                          <p className="text-white font-medium">{user.organization}</p>
                        </div>
                      )}
                      {user.jobTitle && (
                        <div>
                          <p className="text-white/40 text-xs">Designation</p>
                          <p className="text-white font-medium">{user.jobTitle}</p>
                        </div>
                      )}
                      {user.gender && (
                        <div>
                          <p className="text-white/40 text-xs">Gender</p>
                          <p className="text-white capitalize">{user.gender.toLowerCase()}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-white/40 text-xs">Applied</p>
                        <p className="text-white">
                          {new Date(user.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", year: "numeric"
                          })}
                        </p>
                      </div>
                    </div>

                    {/* ID Proof */}
                    {(user.idProofUrl || user.profile?.idProof || user.coachProfile?.idProof) && (
                      <a
                        href={user.idProofUrl || user.profile?.idProof || user.coachProfile?.idProof || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 text-[#FF6B1A] text-sm font-medium rounded-lg hover:bg-[#FF6B1A]/20 transition-colors"
                      >
                        📄 View ID / Employment Proof
                      </a>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex md:flex-col gap-2 flex-shrink-0">
                    <ApprovalButton userId={user.id} action="approve" />
                    <ApprovalButton userId={user.id} action="reject" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent actions */}
      {recentlyActioned.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Recently Actioned</h2>
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-white/40 text-xs uppercase border-b border-white/10">
                <tr>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Organization</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentlyActioned.map(user => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-3 text-white font-medium">{user.name || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        user.role === "SCOUT"
                          ? "bg-[#378ADD]/20 text-[#378ADD]"
                          : "bg-[#FF6B1A]/20 text-[#FF6B1A]"
                      }`}>{user.role}</span>
                    </td>
                    <td className="px-4 py-3 text-white/60">{user.organization || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        user.accountStatus === "ACTIVE"
                          ? "bg-[#22C55E]/20 text-[#22C55E]"
                          : "bg-red-500/20 text-red-400"
                      }`}>
                        {user.accountStatus === "ACTIVE" ? "✓ Approved" : "✗ Rejected"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}