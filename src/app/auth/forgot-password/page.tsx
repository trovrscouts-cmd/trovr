"use client";

import { useState } from "react";
import { Loader2, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (res.ok) {
      setSent(true);
    } else {
      setError(data.error || "Failed to send reset email. Please try again.");
    }

    setLoading(false);
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 bg-[#22C55E]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-[#22C55E]" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-white mb-3">Check your email</h1>
          <p className="text-[#8B949E] mb-6 leading-relaxed">
            We've sent a password reset link to <strong className="text-white">{email}</strong>.
            The link expires in 1 hour.
          </p>
          <p className="text-[#8B949E] text-sm mb-6">
            Didn't receive it? Check your spam folder or{" "}
            <button
              onClick={() => setSent(false)}
              className="text-[#FF6B1A] hover:underline"
            >
              try again
            </button>
          </p>
          <Link
            href="/auth/signin"
            className="inline-flex items-center gap-2 text-[#8B949E] hover:text-white transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#FF6B1A]/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-[#FF6B1A]" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-white mb-2">Forgot password?</h1>
          <p className="text-[#8B949E]">
            Enter your email and we'll send you a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[#8B949E] text-sm">Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full bg-[#152018] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email}
            className="w-full py-3 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-40 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

          <Link
            href="/auth/signin"
            className="flex items-center justify-center gap-2 text-[#8B949E] hover:text-white transition-colors text-sm mt-4"
          >
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
        </form>
      </div>
    </div>
  );
}