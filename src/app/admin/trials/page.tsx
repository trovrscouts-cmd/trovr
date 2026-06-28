import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function AdminTrialsPage() {
  const trials = await prisma.trialAnnouncement.findMany({
    include: { user: true, _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">All Trials ({trials.length})</h1>
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-white/40 text-xs uppercase border-b border-white/10">
            <tr>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Posted By</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Applicants</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {trials.map(t => (
              <tr key={t.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 text-white font-medium">{t.title}</td>
                <td className="px-4 py-3 text-white/60">{t.user.name}</td>
                <td className="px-4 py-3 text-white/60">{new Date(t.date).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3 text-white">{t._count.applications}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${t.status === "APPROVED" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>{t.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
