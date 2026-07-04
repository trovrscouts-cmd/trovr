import { Zap } from "lucide-react";
import Link from "next/link";
import { getUserSubscription } from "@/lib/subscription";
import { auth } from "@/auth";

interface FreeBannerProps {
  feature?: string;
}

export default async function FreeBanner({ feature }: FreeBannerProps) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const sub = await getUserSubscription(session.user.id);
  if (sub.isPro) return null;

  return (
    <div className="bg-[#152018] border border-[#FF6B1A]/20 rounded-xl p-4 flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className="p-1.5 bg-[#FF6B1A]/10 rounded-lg">
          <Zap className="w-4 h-4 text-[#FF6B1A]" />
        </div>
        <div>
          <p className="text-white text-sm font-bold">You are on the Free plan</p>
          <p className="text-[#8B949E] text-xs">
            {feature || "Upgrade to Pro to unlock all features"}
          </p>
        </div>
      </div>
      <Link
        href="/pricing"
        className="px-4 py-2 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold rounded-lg text-sm transition-colors whitespace-nowrap"
      >
        Upgrade →
      </Link>
    </div>
  );
}
