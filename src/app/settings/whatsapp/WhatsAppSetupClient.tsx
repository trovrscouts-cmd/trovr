"use client";

import { useState } from "react";
import { MessageCircle, Smartphone, CheckCircle2, Loader2 } from "lucide-react";

const WHATSAPP_BOT_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER || "+91 XXXXX XXXXX";

export default function WhatsAppSetupClient({
  isConnected,
  connectedNumber,
}: {
  isConnected: boolean;
  connectedNumber: string | null;
}) {
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "verify">("phone");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendCode = async () => {
    if (!phone.match(/^[6-9]\d{9}$/)) {
      setError("Please enter a valid 10-digit Indian mobile number");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/whatsapp/send-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: `91${phone}` }),
    });

    const data = await res.json();
    if (res.ok) {
      setStep("verify");
    } else {
      setError(data.error || "Failed to send code");
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    if (code.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/whatsapp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: `91${phone}`, code }),
    });

    if (res.ok) {
      window.location.reload();
    } else {
      const data = await res.json();
      setError(data.error || "Invalid code");
    }
    setLoading(false);
  };

  if (isConnected) {
    return (
      <div className="space-y-6">
        <div className="bg-[#22C55E]/10 border border-[#22C55E]/30 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-6 h-6 text-[#22C55E]" />
            <div>
              <p className="text-white font-bold">WhatsApp Connected</p>
              <p className="text-[#8B949E] text-sm">+{connectedNumber}</p>
            </div>
          </div>
          <div className="bg-[#0D1F0F] rounded-xl p-4 space-y-3">
            <p className="text-white text-sm font-bold">How to log stats:</p>
            <p className="text-[#8B949E] text-sm">Send a WhatsApp message to our bot with your match stats in plain English.</p>
            <div className="space-y-2 mt-3">
              {[
                "Scored 67 runs off 45 balls with 3 fours vs Mumbai XI in T20",
                "Took 4 wickets gave 28 runs in 4 overs vs Chennai CC ODI",
                "All rounder: 45 runs and 2 wickets vs Delhi XI district match"
              ].map(ex => (
                <p key={ex} className="text-[#C8D5C9] text-xs bg-[#152018] rounded-lg p-2.5 italic">
                  "{ex}"
                </p>
              ))}
            </div>
          </div>
          <div className="mt-4 p-4 bg-[#152018] rounded-xl border border-[#1E3320]">
            <p className="text-white text-sm font-bold mb-1">Bot Number</p>
            <p className="text-[#25D366] font-mono text-xl font-bold">{WHATSAPP_BOT_NUMBER}</p>
            <p className="text-[#8B949E] text-xs mt-1">Save this number and start sending your match stats!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-[#25D366]/10 rounded-xl">
          <MessageCircle className="w-6 h-6 text-[#25D366]" />
        </div>
        <div>
          <p className="text-white font-bold">Connect WhatsApp</p>
          <p className="text-[#8B949E] text-sm">Log stats without opening the app</p>
        </div>
      </div>

      {step === "phone" ? (
        <div className="space-y-4">
          <div>
            <label className="text-[#8B949E] text-sm mb-2 block">Your WhatsApp Number</label>
            <div className="flex gap-2">
              <div className="flex items-center px-3 bg-[#0D1F0F] border border-[#1E3320] rounded-lg text-[#8B949E] text-sm">
                +91
              </div>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="9876543210"
                className="flex-1 bg-[#0D1F0F] border border-[#1E3320] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#25D366] transition-colors"
              />
            </div>
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button
            onClick={handleSendCode}
            disabled={loading || phone.length !== 10}
            className="w-full py-3 bg-[#25D366] hover:bg-[#25D366]/90 disabled:opacity-40 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
            {loading ? "Sending..." : "Send Verification Code"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[#8B949E] text-sm">
            We sent a WhatsApp message to +91{phone} with a 6-digit code.
          </p>
          <input
            type="text"
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="Enter 6-digit code"
            className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-lg px-3 py-3 text-white text-center text-2xl tracking-widest font-mono focus:outline-none focus:border-[#25D366] transition-colors"
          />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button
            onClick={handleVerify}
            disabled={loading || code.length !== 6}
            className="w-full py-3 bg-[#FF6B1A] disabled:opacity-40 text-white font-bold rounded-xl flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Verifying..." : "Verify & Connect"}
          </button>
          <button
            onClick={() => { setStep("phone"); setCode(""); setError(""); }}
            className="w-full text-[#8B949E] text-sm hover:text-white transition-colors"
          >
            ← Change number
          </button>
        </div>
      )}
    </div>
  );
}