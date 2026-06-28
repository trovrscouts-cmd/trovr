"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import Script from "next/script";

export default function BoostButton() {
  const [loading, setLoading] = useState(false);

  const handleBoost = async () => {
    setLoading(true);
    try {
      // Create order
      const orderRes = await fetch("/api/payments/create-boost-order", { method: "POST" });
      const order = await orderRes.json();

      if (order.error) {
        alert("Failed to create order: " + order.error);
        setLoading(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: order.amount,
        currency: order.currency,
        name: "Trovr",
        description: "Profile Boost (7 Days)",
        order_id: order.id,
        handler: async function (response: any) {
          const verifyRes = await fetch("/api/payments/verify-boost", {
            method: "POST",
            body: JSON.stringify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            alert("Boost activated successfully!");
            window.location.reload();
          } else {
            alert("Payment verification failed.");
          }
        },
        theme: {
          color: "#FF6B1A",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        alert("Payment Failed: " + response.error.description);
      });
      rzp.open();
    } catch (e) {
      console.error(e);
      alert("Payment initialization failed.");
    }
    setLoading(false);
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <Button className="w-full" onClick={handleBoost} disabled={loading}>
        {loading ? "Processing..." : "Boost Profile - ₹299"}
      </Button>
    </>
  );
}
