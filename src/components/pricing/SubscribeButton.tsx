"use client";
import { useState } from "react";
import Script from "next/script";
import { Loader2, Zap } from "lucide-react";
import { useRouter } from "next/navigation";

interface SubscribeButtonProps {
  billingPeriod: "monthly" | "annual";
  className?: string;
  label?: string;
  variant?: "primary" | "secondary";
}

export default function SubscribeButton({
  billingPeriod,
  className = "",
  label,
  variant = "primary",
}: SubscribeButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const defaultLabel = billingPeriod === "annual" ? "Upgrade — Best Value" : "Upgrade Monthly";

  const handleSubscribe = async () => {
    setLoading(true);
    setError("");

    try {
      // Step 1: Create subscription on backend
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

      // Step 2: Open Razorpay checkout
      const options = {
        key: data.razorpayKeyId,
        subscription_id: data.subscriptionId,
        name: "Trovr",
        description: `Pro ${billingPeriod === "annual" ? "Yearly" : "Monthly"} Subscription`,
        image: "https://www.trovr.in/logo.png",
        prefill: {
          email: data.userEmail || "",
          name: data.userName || "",
        },
        theme: {
          color: "#FF6B1A",
        },
        modal: {
          backdropclose: false,
          escape: false,
          ondismiss: function () {
            setLoading(false);
          },
        },
        handler: function (response: any) {
          // Payment successful
          // The webhook will update the database
          // We redirect to a success page that polls for status
          router.push(`/subscription/success?sub=${response.razorpay_subscription_id}`);
        },
      };

      const rzp = new (window as any).Razorpay(options);

      rzp.on("payment.failed", function (response: any) {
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
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />
      <div className="space-y-2 w-full">
        <button
          onClick={handleSubscribe}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 font-bold transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Opening payment...</>
          ) : (
            <><Zap className="w-4 h-4" /> {label || defaultLabel}</>
          )}
        </button>
        {error && (
          <p className="text-red-400 text-xs text-center">{error}</p>
        )}
      </div>
    </>
  );
}
