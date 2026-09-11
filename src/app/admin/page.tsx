import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminOverview() {
  const [
    totalUsers, totalPlayers, totalScouts, totalAcademies, totalCoaches,
    totalStats, totalClips, totalPosts, totalTrials, totalApplications,
    pendingScouts, pendingAcademies,
    recentUsers, pendingApprovals
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "PLAYER" } }),
    prisma.user.count({ where: { role: "SCOUT" } }),
    prisma.user.count({ where: { role: "ACADEMY" } }),
    prisma.user.count({ where: { role: "COACH" } }),
    prisma.playerStat.count(),
    prisma.performanceClip.count(),
    prisma.post.count(),
    prisma.trialAnnouncement.count(),
    prisma.trialApplication.count(),
    prisma.profile.count({ where: { verificationStatus: "PENDING", user: { role: "SCOUT" } } }),
    prisma.profile.count({ where: { verificationStatus: "PENDING", user: { role: "ACADEMY" } } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { profile: true } }),
    prisma.user.count({ where: { accountStatus: "PENDING_APPROVAL" } })
  ]);

  const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
      <p className="text-white/50 text-xs mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value.toLocaleString()}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Platform Overview</h1>
        <p className="text-white/40 mt-1">Live data from the Trovr database</p>
      </div>

      {/* Alert for pending approvals */}
      {pendingApprovals > 0 && (
        <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-xl p-4">
          <p className="text-[#FF6B1A] font-bold">
            🔔 {pendingApprovals} account{pendingApprovals !== 1 ? "s" : ""} pending approval
          </p>
          <p className="text-[#FF6B1A]/70 text-sm mt-1">
            Scout and coach registrations are waiting for your review.{" "}
            <a href="/admin/approvals" className="underline font-medium">
              Review now →
            </a>
          </p>
        </div>
      )}

      {/* Alert for pending verifications */}
      {(pendingScouts > 0 || pendingAcademies > 0) && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
          <p className="text-yellow-400 font-bold">⚠️ Pending Verifications</p>
          <p className="text-yellow-400/70 text-sm mt-1">
            {pendingScouts} scout{pendingScouts !== 1 ? "s" : ""} and {pendingAcademies} academy/academies awaiting verification.
            <a href="/admin/verification" className="underline ml-2">Review now →</a>
          </p>
        </div>
      )}

      {/* Stats grid */}
      <div>
        <h2 className="text-white font-semibold mb-3">Users</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <StatCard label="Total Users" value={totalUsers} color="text-white" />
          <StatCard label="Players" value={totalPlayers} color="text-[#22C55E]" />
          <StatCard label="Scouts" value={totalScouts} color="text-[#378ADD]" />
          <StatCard label="Academies" value={totalAcademies} color="text-[#F5C842]" />
          <StatCard label="Coaches" value={totalCoaches} color="text-[#FF6B1A]" />
        </div>
      </div>

      <div>
        <h2 className="text-white font-semibold mb-3">Content</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Match Stats Logged" value={totalStats} color="text-white" />
          <StatCard label="Performance Clips" value={totalClips} color="text-white" />
          <StatCard label="Community Posts" value={totalPosts} color="text-white" />
          <StatCard label="Trial Applications" value={totalApplications} color="text-white" />
        </div>
      </div>

      {/* Recent signups */}
      <div>
        <h2 className="text-white font-semibold mb-3">Recent Signups</h2>
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-white/40 text-xs uppercase border-b border-white/10">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Joined</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((user: any) => (
                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-4 py-3 text-white font-medium">{user.name || "—"}</td>
                  <td className="px-4 py-3 text-white/60">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      user.role === "PLAYER" ? "bg-[#22C55E]/20 text-[#22C55E]" :
                      user.role === "SCOUT" ? "bg-[#378ADD]/20 text-[#378ADD]" :
                      user.role === "ACADEMY" ? "bg-[#F5C842]/20 text-[#F5C842]" :
                      user.role === "COACH" ? "bg-[#FF6B1A]/20 text-[#FF6B1A]" :
                      "bg-white/10 text-white/60"
                    }`}>{user.role || "No role"}</span>
                  </td>
                  <td className="px-4 py-3 text-white/40">{new Date(user.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${user.profile?.verificationStatus === "APPROVED" ? "bg-[#22C55E]/20 text-[#22C55E]" : "bg-yellow-500/20 text-yellow-400"}`}>
                      {user.profile?.verificationStatus || "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
