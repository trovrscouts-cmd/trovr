import { Check, X, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import Link from "next/link";
import { auth } from "@/auth";
import { getUserSubscription } from "@/lib/subscription";
import SubscribeButton from "@/components/pricing/SubscribeButton";
import PricingTabs from "@/components/pricing/PricingTabs";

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

          <PricingTabs 
            initialRole={userRole} 
            isLoggedIn={!!session?.user} 
            isPro={!!currentSub?.isPro} 
          />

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
