"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, Zap } from "lucide-react";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const subId = searchParams.get("sub");
  const [status, setStatus] = useState<"checking" | "active" | "pending">("checking");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    // Poll subscription status every 2 seconds for up to 30 seconds
    const checkStatus = async () => {
      try {
        const res = await fetch("/api/subscriptions/status");
        const data = await res.json();

        if (data.isPro) {
          setStatus("active");
          // Redirect to dashboard after 3 seconds
          setTimeout(() => {
            router.push("/dashboard?welcome=pro");
          }, 3000);
        } else if (attempts < 15) {
          setAttempts(a => a + 1);
          setTimeout(checkStatus, 2000);
        } else {
          setStatus("pending");
        }
      } catch {
        setStatus("pending");
      }
    };

    checkStatus();
  }, []);

  if (status === "active") {
    return (
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-[#22C55E]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-12 h-12 text-[#22C55E]" />
          </div>
          <h1 className="text-4xl font-heading font-bold text-white mb-3">Welcome to Pro! 🎉</h1>
          <p className="text-[#8B949E] text-lg mb-6">Your subscription is now active. All Pro features are unlocked.</p>
          <div className="bg-[#152018] border border-[#22C55E]/30 rounded-2xl p-4 mb-6">
            <p className="text-[#22C55E] text-sm">Redirecting to your Pro dashboard...</p>
          </div>
          <button
            onClick={() => router.push("/dashboard?welcome=pro")}
            className="px-8 py-3 bg-[#FF6B1A] text-white font-bold rounded-xl"
          >
            Go to Dashboard Now →
          </button>
        </div>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-[#FF6B1A]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Zap className="w-12 h-12 text-[#FF6B1A]" />
          </div>
          <h1 className="text-3xl font-heading font-bold text-white mb-3">Payment Received!</h1>
          <p className="text-[#8B949E] mb-6">Your payment was successful. Your Pro features will activate within a few minutes. Check your notifications.</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="px-8 py-3 bg-[#FF6B1A] text-white font-bold rounded-xl"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-[#FF6B1A] animate-spin mx-auto mb-4" />
        <p className="text-white font-bold text-lg">Activating your Pro subscription...</p>
        <p className="text-[#8B949E] text-sm mt-2">This takes just a few seconds</p>
      </div>
    </div>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-[#FF6B1A] animate-spin" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
