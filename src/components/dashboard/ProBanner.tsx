import { Zap, Calendar, Crown } from "lucide-react";
import Link from "next/link";
import { getUserSubscription } from "@/lib/subscription";
import { auth } from "@/auth";

export default async function ProBanner() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const sub = await getUserSubscription(session.user.id);

  if (sub.isFree) return null;

  const isExpiringSoon = sub.daysRemaining !== null && sub.daysRemaining <= 7;

  return (
    <div className={`rounded-xl p-3 flex items-center justify-between mb-6 border ${
      isExpiringSoon
        ? "bg-yellow-500/10 border-yellow-500/30"
        : "bg-[#FF6B1A]/10 border-[#FF6B1A]/30"
    }`}>
      <div className="flex items-center gap-3">
        <div className={`p-1.5 rounded-lg ${isExpiringSoon ? "bg-yellow-500/20" : "bg-[#FF6B1A]/20"}`}>
          <Crown className={`w-4 h-4 ${isExpiringSoon ? "text-yellow-400" : "text-[#FF6B1A]"}`} />
        </div>
        <div>
          <p className={`text-sm font-bold ${isExpiringSoon ? "text-yellow-400" : "text-[#FF6B1A]"}`}>
            {isExpiringSoon ? `Pro expires in ${sub.daysRemaining} days` : "Trovr Pro — Active"}
          </p>
          <p className="text-xs text-[#8B949E]">
            {sub.period === "annual" ? "Annual" : "Monthly"} plan
            {sub.expiresAt ? ` · Renews ${new Date(sub.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : ""}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {isExpiringSoon && (
          <Link href="/pricing" className="px-3 py-1.5 bg-yellow-500 text-black rounded-lg text-xs font-bold hover:bg-yellow-400">
            Renew
          </Link>
        )}
        <Link href="/settings/subscription" className="text-xs text-[#8B949E] hover:text-white transition-colors">
          Manage
        </Link>
      </div>
    </div>
  );
}
