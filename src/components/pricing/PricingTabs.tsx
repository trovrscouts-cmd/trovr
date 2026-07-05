"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import SubscribeButton from "@/components/pricing/SubscribeButton";

type Role = "player" | "scout" | "academy" | "coach";

interface PricingTabsProps {
  initialRole?: Role;
  isLoggedIn: boolean;
  isPro: boolean;
}

export default function PricingTabs({ initialRole, isLoggedIn, isPro }: PricingTabsProps) {
  const [activeRole, setActiveRole] = useState<Role>(initialRole || "player");

  const roleData = {
    player: {
      monthlyPrice: "249",
      annualPrice: "2,199",
      freeFeatures: [
        { text: "Public Player Profile", included: true },
        { text: "5 Video Clips (720p)", included: true },
        { text: "10 Match Stat Entries", included: true },
        { text: "3 Trial Applications / month", included: true },
        { text: "AI Performance Insights", included: false },
        { text: "Initiate Messages", included: false },
      ],
      proFeatures: [
        { text: "15 Video Clips (1080p)", included: true },
        { text: "Unlimited Match Stat Entries", included: true },
        { text: "Unlimited Trial Applications", included: true },
        { text: "AI Performance Insights", included: true },
        { text: "Initiate Messages", included: true },
        { text: "1 Free Profile Boost / month", included: true },
      ]
    },
    scout: {
      monthlyPrice: "999",
      annualPrice: "8,499",
      freeFeatures: [
        { text: "Max 10 Players in Shortlist", included: true },
        { text: "2 Trial Posts / month", included: true },
        { text: "10 AI Assistant Queries / day", included: true },
        { text: "Watch Full Clips", included: false },
        { text: "Initiate Messages", included: false },
      ],
      proFeatures: [
        { text: "Unlimited Shortlist", included: true },
        { text: "Unlimited Trial Posts", included: true },
        { text: "Unlimited AI Assistant Queries", included: true },
        { text: "Watch All Player Clips", included: true },
        { text: "Initiate Messages with Players", included: true },
      ]
    },
    academy: {
      monthlyPrice: "1,999",
      annualPrice: "17,499",
      freeFeatures: [
        { text: "Max 10 Verified Players", included: true },
        { text: "Max 2 Coaches", included: true },
        { text: "1 Trial Post / month", included: true },
        { text: "View Detailed Player Stats", included: false },
        { text: "Initiate Messages", included: false },
      ],
      proFeatures: [
        { text: "Unlimited Verified Players", included: true },
        { text: "Unlimited Coaches", included: true },
        { text: "Unlimited Trial Posts", included: true },
        { text: "View Detailed Player Stats", included: true },
        { text: "Initiate Messages with Players", included: true },
      ]
    },
    coach: {
      monthlyPrice: "499",
      annualPrice: "4,299",
      freeFeatures: [
        { text: "Manage up to 5 Students", included: true },
        { text: "View Student Stats", included: false },
        { text: "Initiate Messages", included: false },
      ],
      proFeatures: [
        { text: "Manage Unlimited Students", included: true },
        { text: "View Detailed Student Stats", included: true },
        { text: "Initiate Messages with Students", included: true },
      ]
    }
  };

  const data = roleData[activeRole];
  const showCurrentPlan = isLoggedIn && initialRole === activeRole;

  return (
    <div className="w-full">
      <div className="flex flex-wrap justify-center gap-2 mb-12">
        {(["player", "scout", "academy", "coach"] as Role[]).map((role) => (
          <button
            key={role}
            onClick={() => setActiveRole(role)}
            className={`px-6 py-2 rounded-full font-semibold text-sm transition-all ${
              activeRole === role
                ? "bg-accent text-accent-foreground shadow-md"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </button>
        ))}
      </div>

      <div className={`grid grid-cols-1 ${activeRole === 'academy' ? 'max-w-md' : 'md:grid-cols-2'} gap-8 max-w-4xl mx-auto mb-24`}>
        {/* Free Plan */}
        {activeRole !== 'academy' && (
          <div className="p-8 rounded-3xl bg-card border border-border flex flex-col shadow-sm">
          <h3 className="font-heading text-2xl font-bold mb-2">Free</h3>
          <p className="text-muted-foreground text-sm mb-6 h-10">Essential tools to get started as a {activeRole}.</p>
          <div className="text-5xl font-bold mb-8">₹0<span className="text-lg font-normal text-muted-foreground">/mo</span></div>
          
          {!showCurrentPlan ? (
            <Link href={`/auth/signup?role=${activeRole}`} className="w-full mb-8 block">
              <Button variant="outline" className="w-full h-12 text-base font-semibold rounded-xl">Get Started</Button>
            </Link>
          ) : !isPro ? (
            <div className="w-full text-center py-3 bg-muted text-muted-foreground rounded-xl font-bold mb-8 h-12 flex items-center justify-center">
              ✓ Your Current Plan
            </div>
          ) : (
            <div className="h-12 mb-8"></div>
          )}
          
          <div className="space-y-4 flex-1">
            <div className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">Core Features</div>
            {data.freeFeatures.map((f, i) => (
              <div key={i} className={`flex items-start gap-3 text-sm ${!f.included ? 'text-muted-foreground' : ''}`}>
                {f.included ? (
                  <Check className="w-5 h-5 text-success shrink-0" />
                ) : (
                  <X className="w-5 h-5 shrink-0" />
                )}
                {f.text}
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Pro Plan */}
        <div className={`p-8 rounded-3xl bg-primary text-primary-foreground border-2 border-accent shadow-2xl flex flex-col relative transform ${activeRole !== 'academy' ? 'md:-translate-y-4' : ''}`}>
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-6 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider shadow-lg">
            Recommended
          </div>
          <h3 className="font-heading text-2xl font-bold mb-2 text-white">Pro</h3>
          <p className="text-primary-foreground/80 text-sm mb-6 h-10">Advanced tools to elevate your game.</p>
          <div className="text-5xl font-bold mb-8 text-white">₹{data.monthlyPrice}<span className="text-lg font-normal text-primary-foreground/70">/mo</span></div>
          
          {showCurrentPlan ? (
            isPro ? (
              <div className="w-full text-center py-3 bg-[#22C55E]/20 text-[#22C55E] rounded-xl font-bold mb-8 h-12 flex items-center justify-center">
                ✓ Your Current Plan
              </div>
            ) : (
              <div className="space-y-3 mb-8">
                <SubscribeButton
                  billingPeriod="annual"
                  label={`Upgrade Annual — ₹${data.annualPrice}/yr`}
                  className="py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl text-sm w-full"
                />
                <SubscribeButton
                  billingPeriod="monthly"
                  label={`Monthly — ₹${data.monthlyPrice}/mo`}
                  className="py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm w-full"
                  variant="secondary"
                />
              </div>
            )
          ) : (
            <Link href={`/auth/signin?callbackUrl=/pricing`} className="block w-full text-center py-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-bold mb-8 h-12 flex items-center justify-center">
              Sign in to upgrade →
            </Link>
          )}
          
          <div className="space-y-4 flex-1">
            <div className="font-semibold text-sm uppercase tracking-wider text-primary-foreground/70 mb-4">
              {activeRole === 'academy' ? 'Core Features:' : 'Everything in Free, plus:'}
            </div>
            {data.proFeatures.map((f, i) => (
              <div key={i} className="flex items-start gap-3 text-sm text-white">
                <Check className="w-5 h-5 text-accent shrink-0" />
                {f.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
