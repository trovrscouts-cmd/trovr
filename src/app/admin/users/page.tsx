import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function AdminUsersPage({
  searchParams
}: {
  searchParams: { role?: string; search?: string; page?: string }
}) {
  const { role, search, page } = await searchParams;
  const pageNum = parseInt(page || "1");
  const pageSize = 50;

  const where: any = {};
  if (role) where.role = role.toUpperCase();
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: { profile: true },
      orderBy: { createdAt: "desc" },
      take: pageSize,
      skip: (pageNum - 1) * pageSize
    }),
    prisma.user.count({ where })
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">All Users ({total})</h1>
      </div>

      {/* Filters */}
      <form className="flex gap-3">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by name or email..."
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm flex-1 focus:outline-none focus:border-[#FF6B1A]"
        />
        <select
          name="role"
          defaultValue={role || ""}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="player">Players</option>
          <option value="scout">Scouts</option>
          <option value="academy">Academies</option>
          <option value="coach">Coaches</option>
        </select>
        <button type="submit" className="px-4 py-2 bg-[#FF6B1A] text-white rounded-lg text-sm font-bold">
          Filter
        </button>
      </form>

      {/* Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-white/40 text-xs uppercase border-b border-white/10">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Gender</th>
              <th className="px-4 py-3 text-left">Location</th>
              <th className="px-4 py-3 text-left">Joined</th>
              <th className="px-4 py-3 text-left">Verification</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 text-white font-medium">
                  <Link href={user.role === "PLAYER" ? `/player/${user.id}` : "#"} className="hover:text-[#FF6B1A]">
                    {user.name || "—"}
                  </Link>
                </td>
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
                <td className="px-4 py-3 text-white/60 capitalize">{user.gender?.toLowerCase() || "—"}</td>
                <td className="px-4 py-3 text-white/60">{user.profile?.city ? `${user.profile.city}, ${user.profile.state}` : "—"}</td>
                <td className="px-4 py-3 text-white/40">{new Date(user.createdAt).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    user.profile?.verificationStatus === "APPROVED"
                      ? "bg-[#22C55E]/20 text-[#22C55E]"
                      : user.profile?.verificationStatus === "REJECTED"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-yellow-500/20 text-yellow-400"
                  }`}>
                    {user.profile?.verificationStatus || "No profile"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-white/40 text-sm">
        <p>Showing {Math.min((pageNum - 1) * pageSize + 1, total)}–{Math.min(pageNum * pageSize, total)} of {total}</p>
        <div className="flex gap-2">
          {pageNum > 1 && (
            <Link href={`?page=${pageNum - 1}${role ? `&role=${role}` : ""}${search ? `&search=${search}` : ""}`}
              className="px-3 py-1 bg-white/5 rounded-lg hover:bg-white/10">← Prev</Link>
          )}
          {pageNum * pageSize < total && (
            <Link href={`?page=${pageNum + 1}${role ? `&role=${role}` : ""}${search ? `&search=${search}` : ""}`}
              className="px-3 py-1 bg-white/5 rounded-lg hover:bg-white/10">Next →</Link>
          )}
        </div>
      </div>
    </div>
  );
}
