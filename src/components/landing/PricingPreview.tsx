import PricingTabs from "@/components/pricing/PricingTabs";
import { auth } from "@/auth";
import { getUserSubscription } from "@/lib/subscription";

export async function PricingPreview() {
  const session = await auth();
  const userRole = (session?.user as any)?.role?.toLowerCase();
  let currentSub = null;
  if (session?.user?.id) {
    currentSub = await getUserSubscription(session.user.id);
  }

  return (
    <section
      id="pricing"
      className="w-full py-32 relative"
      style={{ background: "var(--bg-surface)" }}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="w-8 h-px" style={{ background: "var(--saffron-500)" }} />
            <span className="text-xs font-bold tracking-[0.18em] uppercase font-mono" style={{ color: "var(--saffron-500)" }}>
              Pricing
            </span>
            <div className="w-8 h-px" style={{ background: "var(--saffron-500)" }} />
          </div>
          <h2
            className="font-heading mb-4"
            style={{ fontSize: "clamp(2.2rem, 5vw, 3.5rem)", color: "var(--text-primary)", lineHeight: "0.95" }}
          >
            START FREE.{" "}
            <span style={{ color: "var(--saffron-500)" }}>UPGRADE WHEN READY.</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
            Every role has a free tier. Upgrade to Pro for unlimited access, AI insights, and advanced discovery tools.
          </p>
        </div>

        <PricingTabs
          initialRole={userRole}
          isLoggedIn={!!session?.user}
          isPro={!!currentSub?.isPro}
        />
      </div>
    </section>
  );
}