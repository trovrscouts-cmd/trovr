import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getUserSubscription } from "@/lib/subscription";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";
import CancelButton from "./CancelButton";

export default async function SubscriptionSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const sub = await getUserSubscription(session.user.id);

  const payments = await prisma.payment.findMany({
    where: { userId: session.user.id, type: "SUBSCRIPTION" },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-8 px-4">
      <BackButton href="/settings" />
      <h1 className="text-3xl font-heading font-bold text-white">Subscription</h1>

      {/* Current Plan */}
      <div className={`rounded-2xl p-6 border ${
        sub.isPro
          ? "bg-[#FF6B1A]/10 border-[#FF6B1A]/30"
          : "bg-[#152018] border-[#1E3320]"
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              {sub.isPro ? "Trovr Pro" : "Trovr Free"}
            </h2>
            <p className="text-[#8B949E] text-sm mt-0.5">
              {sub.isPro
                ? `${sub.period === "annual" ? "Annual" : "Monthly"} billing · Renews ${sub.expiresAt?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`
                : "No active subscription"
              }
            </p>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
            sub.isPro
              ? "bg-[#FF6B1A] text-white"
              : "bg-[#1E3320] text-[#8B949E]"
          }`}>
            {sub.isPro ? "ACTIVE" : "FREE"}
          </span>
        </div>

        {sub.isPro && sub.daysRemaining !== null && sub.daysRemaining <= 7 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 mb-4">
            <p className="text-yellow-400 text-sm font-medium">
              ⚠️ Your subscription expires in {sub.daysRemaining} day{sub.daysRemaining !== 1 ? "s" : ""}
            </p>
          </div>
        )}

        {sub.isFree ? (
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold rounded-xl transition-colors"
          >
            Upgrade to Pro →
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            {sub.status === "ACTIVE" && <CancelButton />}
            {sub.status === "CANCELLED" && (
              <div className="text-[#8B949E] text-sm">
                Cancelled — Pro access until {sub.expiresAt?.toLocaleDateString("en-IN")}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment History */}
      {payments.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Payment History</h2>
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl overflow-hidden">
            {payments.map((payment, i) => (
              <div key={payment.id} className={`flex items-center justify-between p-4 ${i !== payments.length - 1 ? "border-b border-[#1E3320]" : ""}`}>
                <div>
                  <p className="text-white text-sm font-medium">Pro Subscription</p>
                  <p className="text-[#8B949E] text-xs">{new Date(payment.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#22C55E] font-bold">₹{payment.amount}</p>
                  <p className="text-[#8B949E] text-xs uppercase">{payment.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub.isFree && payments.length === 0 && (
        <div className="text-center text-[#8B949E] py-8">
          <p>No payment history yet.</p>
        </div>
      )}
    </div>
  );
}
