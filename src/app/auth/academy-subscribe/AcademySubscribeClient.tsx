"use client";

import { useState } from "react";
import { Loader2, GraduationCap, Check, Zap } from "lucide-react";
import Script from "next/script";
import Link from "next/link";

const FEATURES_FREE = [
  "Basic academy profile page",
  "Listed in player search",
  "Verified Academy badge",
];

const FEATURES_PRO = [
  "Unlimited enrolled & verified players",
  "Unlimited coaches on staff",
  "Unlimited trial announcements",
  "Full player stats dashboard",
  "Bulk player messaging",
  "AI Squad Planner",
  "Academy analytics",
  "Featured Academy placement",
  "Multi-admin access (3 seats)",
  "Talent Pipeline Export",
];

export default function AcademySubscribeClient({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const [loading, setLoading] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("annual");
  const [error, setError] = useState("");

  const price = billingPeriod === "annual" ? "₹17,499/year" : "₹1,999/month";
  const savings = billingPeriod === "annual" ? "Save ₹6,489/year vs monthly" : "";

  const handleSubscribe = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/subscriptions/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billingPeriod }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to start subscription");
        setLoading(false);
        return;
      }

      const options = {
        key: data.razorpayKeyId,
        subscription_id: data.subscriptionId,
        name: "Trovr",
        description: `Academy Pro ${billingPeriod === "annual" ? "Annual" : "Monthly"} Subscription`,
        image: "https://www.trovr.in/logo.png",
        prefill: {
          email: userEmail,
          name: userName,
        },
        theme: { color: "#FF6B1A" },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: function () {
          window.location.href = "/subscription/success?role=academy";
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        setError("Payment failed: " + (response.error?.description || "Please try again"));
        setLoading(false);
      });
      rzp.open();
    } catch (e: any) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#F5C842]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-[#F5C842]" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-white mb-2">
              Activate Your Academy
            </h1>
            <p className="text-[#8B949E]">
              Academy accounts require a Pro subscription to access all management tools.
            </p>
          </div>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                billingPeriod === "monthly"
                  ? "bg-[#FF6B1A] text-white"
                  : "bg-[#152018] border border-[#1E3320] text-[#8B949E] hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("annual")}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                billingPeriod === "annual"
                  ? "bg-[#FF6B1A] text-white"
                  : "bg-[#152018] border border-[#1E3320] text-[#8B949E] hover:text-white"
              }`}
            >
              Annual
              <span className="ml-1.5 text-xs bg-[#22C55E] text-white px-1.5 py-0.5 rounded-full">
                Save 27%
              </span>
            </button>
          </div>

          {/* Pricing card */}
          <div className="bg-[#152018] border-2 border-[#FF6B1A]/50 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[#F5C842] font-bold text-sm uppercase tracking-wider">Academy Pro</p>
                <p className="text-3xl font-black text-white mt-1">{price}</p>
                {savings && (
                  <p className="text-[#22C55E] text-xs mt-1">{savings}</p>
                )}
              </div>
              <div className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-full">
                Required for Academies
              </div>
            </div>

            <div className="space-y-2 mb-6">
              {FEATURES_PRO.map(f => (
                <div key={f} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                  <span className="text-[#C8D5C9] text-sm">{f}</span>
                </div>
              ))}
            </div>

            {error && (
              <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                {error}
              </p>
            )}

            <button
              onClick={handleSubscribe}
              disabled={loading}
              className="w-full py-4 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-50 text-white font-bold text-lg rounded-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Opening payment...</>
              ) : (
                <><Zap className="w-5 h-5" /> Subscribe & Activate Academy</>
              )}
            </button>
          </div>

          {/* What's included without paying */}
          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 mb-4">
            <p className="text-[#8B949E] text-xs font-medium uppercase tracking-wider mb-3">
              Without subscription your account has:
            </p>
            <div className="space-y-1.5">
              {FEATURES_FREE.map(f => (
                <div key={f} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border border-[#8B949E]/50 flex-shrink-0" />
                  <span className="text-[#8B949E] text-sm">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-[#8B949E] text-xs">
            Questions?{" "}
            <a href="mailto:support@trovr.in" className="text-[#FF6B1A] hover:underline">
              support@trovr.in
            </a>
            {" · "}
            <Link href="/" className="text-[#FF6B1A] hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}