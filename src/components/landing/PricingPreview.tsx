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
    <section id="pricing" className="py-24 bg-muted/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-4xl font-bold mb-4">Simple, transparent pricing</h2>
          <p className="text-lg text-muted-foreground">
            Start for free, upgrade when you need more power and visibility.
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
