import { Check, X, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import Link from "next/link";
import { auth } from "@/auth";
import { getUserSubscription } from "@/lib/subscription";
import SubscribeButton from "@/components/pricing/SubscribeButton";

const faqs = [
  {
    q: "Can I get scouted on the Free plan?",
    a: "Absolutely. Verified scouts can search for and view all free profiles. The Pro and Elite plans just give you more tools to stand out and analyze your performance."
  },
  {
    q: "What is a Profile Boost?",
    a: "A Profile Boost pins your profile to the top of scout search results for a specific filter (e.g., 'Fast Bowlers in Mumbai') for 7 days."
  },
  {
    q: "How does the AI Performance Analyst work?",
    a: "It analyzes the stats you log and the clips you upload to generate actionable insights, highlight strengths, and suggest drills for improvement."
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Yes, you can cancel your subscription at any time from your dashboard settings. Your premium features will remain active until the end of your billing cycle."
  }
];

export default async function PricingPage() {
  const session = await auth();
  const userRole = (session?.user as any)?.role?.toLowerCase();
  let currentSub = null;
  if (session?.user?.id) {
    currentSub = await getUserSubscription(session.user.id);
  }

  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="container mx-auto px-4 md:px-6">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="font-heading text-5xl font-bold mb-6">Invest in your game</h1>
            <p className="text-xl text-muted-foreground">
              Whether you're playing district cricket or aiming for the IPL, we have a plan to get you noticed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-24">
            {/* Free Plan */}
            <div className="p-8 rounded-3xl bg-card border border-border flex flex-col">
              <h3 className="font-heading text-2xl font-bold mb-2">Free</h3>
              <p className="text-muted-foreground text-sm mb-6 h-10">Essential tools to build your digital presence.</p>
              <div className="text-5xl font-bold mb-8">₹0<span className="text-lg font-normal text-muted-foreground">/mo</span></div>
              
              <Link href="/auth/signup?role=player" className="w-full mb-8">
                <Button variant="outline" className="w-full h-12 text-base font-semibold rounded-xl">Get Started</Button>
              </Link>
              
              <div className="space-y-4 flex-1">
                <div className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">Core Features</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> Public Player Profile</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> 5 Video Clips (720p)</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> 20 Match Stat Entries</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> Community Feed Access</div>
                <div className="flex items-start gap-3 text-sm text-muted-foreground"><X className="w-5 h-5 shrink-0" /> AI Performance Insights</div>
                <div className="flex items-start gap-3 text-sm text-muted-foreground"><X className="w-5 h-5 shrink-0" /> Profile Boosts</div>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="p-8 rounded-3xl bg-primary text-primary-foreground border-2 border-accent shadow-2xl flex flex-col relative transform md:-translate-y-4">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-6 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider shadow-lg">
                Recommended
              </div>
              <h3 className="font-heading text-2xl font-bold mb-2 text-white">Pro</h3>
              <p className="text-primary-foreground/80 text-sm mb-6 h-10">Advanced tools for serious cricketers wanting an edge.</p>
              <div className="text-5xl font-bold mb-8 text-white">₹199<span className="text-lg font-normal text-primary-foreground/70">/mo</span></div>
              
              {session ? (
                currentSub?.isPro ? (
                  <div className="w-full text-center py-3 bg-[#22C55E]/20 text-[#22C55E] rounded-xl font-bold mb-8 h-12 flex items-center justify-center">
                    ✓ Your Current Plan
                  </div>
                ) : (
                  <div className="space-y-3 mb-8">
                    <SubscribeButton
                      billingPeriod="annual"
                      label="Upgrade Annual — ₹1,999/yr (Best Value)"
                      className="py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl text-sm"
                    />
                    <SubscribeButton
                      billingPeriod="monthly"
                      label="Monthly — ₹199/mo"
                      className="py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm"
                      variant="secondary"
                    />
                  </div>
                )
              ) : (
                <Link href="/auth/signin" className="block w-full text-center py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-bold mb-8 h-12 flex items-center justify-center">
                  Sign in to upgrade →
                </Link>
              )}
              
              <div className="space-y-4 flex-1">
                <div className="font-semibold text-sm uppercase tracking-wider text-primary-foreground/70 mb-4">Everything in Free, plus:</div>
                <div className="flex items-start gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent shrink-0" /> Unlimited Video Clips (1080p)</div>
                <div className="flex items-start gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent shrink-0" /> Unlimited Match Stat Entries</div>
                <div className="flex items-start gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent shrink-0" /> AI Performance Analyst</div>
                <div className="flex items-start gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent shrink-0" /> 1 Free Profile Boost / month</div>
                <div className="flex items-start gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent shrink-0" /> Priority Support</div>
              </div>
            </div>

            {/* Elite Plan */}
            <div className="p-8 rounded-3xl bg-card border border-border flex flex-col">
              <h3 className="font-heading text-2xl font-bold mb-2">Elite</h3>
              <p className="text-muted-foreground text-sm mb-6 h-10">Maximum exposure and personalized coaching.</p>
              <div className="text-5xl font-bold mb-8">₹499<span className="text-lg font-normal text-muted-foreground">/mo</span></div>
              
              <Button variant="outline" className="w-full h-12 mb-8 text-base font-semibold rounded-xl">
                Upgrade to Elite
              </Button>
              
              <div className="space-y-4 flex-1">
                <div className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">Everything in Pro, plus:</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> 3 Free Profile Boosts / month</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> "Feature Me" Homepage Slot (Rotation)</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> Monthly Video Review by Level 2 Coach</div>
                <div className="flex items-start gap-3 text-sm"><Check className="w-5 h-5 text-success shrink-0" /> Direct Messaging with Academies</div>
              </div>
            </div>
          </div>

          {/* FAQs */}
          <div className="max-w-3xl mx-auto">
            <h2 className="font-heading text-3xl font-bold mb-8 text-center">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqs.map((faq, idx) => (
                <div key={idx} className="p-6 bg-muted/30 rounded-2xl border border-border">
                  <h4 className="font-bold text-lg mb-2 flex gap-3">
                    <HelpCircle className="w-6 h-6 text-accent shrink-0" /> {faq.q}
                  </h4>
                  <p className="text-muted-foreground ml-9">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </>
  );
}
