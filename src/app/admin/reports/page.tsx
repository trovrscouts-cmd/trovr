import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import ReportActionButtons from "./ReportActionButtons";

export default async function AdminReportsPage() {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) redirect("/");

  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      reporter: true,
      reported: true
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">Reports</h1>
        <p className="text-[#8B949E]">Review user-reported accounts and content.</p>
      </div>

      <div className="bg-[#152018] rounded-xl border border-[#1E3320] overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#0D1F0F] text-[#8B949E]">
            <tr>
              <th className="p-4 font-semibold">Reported User</th>
              <th className="p-4 font-semibold">Reported By</th>
              <th className="p-4 font-semibold">Reason</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E3320]">
            {reports.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#8B949E]">No reports found.</td>
              </tr>
            )}
            {reports.map((report) => (
              <tr key={report.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1E3320] flex items-center justify-center overflow-hidden">
                      {report.reported.image ? <img src={report.reported.image} alt="" className="w-full h-full object-cover" /> : <span className="text-white text-xs">{report.reported.name?.[0]}</span>}
                    </div>
                    <div>
                      <Link href={`/player/${report.reportedId}`} className="text-white font-medium hover:text-[#FF6B1A]">{report.reported.name}</Link>
                      <p className="text-[#8B949E] text-xs capitalize">{report.reported.role?.toLowerCase()}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="text-[#8B949E]">{report.reporter.name}</span>
                </td>
                <td className="p-4">
                  <p className="text-white font-medium">{report.reason}</p>
                  {report.details && <p className="text-[#8B949E] text-xs mt-1 max-w-xs truncate" title={report.details}>{report.details}</p>}
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                    report.status === "PENDING" ? "bg-yellow-500/20 text-yellow-500" :
                    report.status === "DISMISSED" ? "bg-zinc-500/20 text-zinc-400" :
                    "bg-green-500/20 text-green-500"
                  }`}>
                    {report.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <ReportActionButtons reportId={report.id} currentStatus={report.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
