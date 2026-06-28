import { prisma } from "@/lib/prisma";

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Payments</h1>
        <div className="bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-center">
          <p className="text-white/40 text-xs">Total Revenue</p>
          <p className="text-2xl font-bold text-[#22C55E]">₹{total.toLocaleString("en-IN")}</p>
        </div>
      </div>
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-white/40 text-xs uppercase border-b border-white/10">
            <tr>
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Razorpay ID</th>
              <th className="px-4 py-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 text-white">{p.user.name}</td>
                <td className="px-4 py-3 text-[#22C55E] font-bold">₹{p.amount}</td>
                <td className="px-4 py-3 text-white/60 capitalize">{p.type.toLowerCase()}</td>
                <td className="px-4 py-3 text-white/40 font-mono text-xs">{p.razorpayId || "—"}</td>
                <td className="px-4 py-3 text-white/40">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
