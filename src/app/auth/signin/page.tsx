"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.89 16.79 15.75 17.55V20.33H19.32C21.41 18.4 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
    <path d="M12 23C14.97 23 17.46 22.02 19.32 20.33L15.75 17.55C14.74 18.23 13.48 18.64 12 18.64C9.14 18.64 6.7 16.71 5.81 14.13H2.13V16.98C3.95 20.61 7.74 23 12 23Z" fill="#34A853"/>
    <path d="M5.81 14.13C5.58 13.44 5.45 12.73 5.45 12C5.45 11.27 5.58 10.56 5.81 9.87V7.02H2.13C1.39 8.5 0.96 10.2 0.96 12C0.96 13.8 1.39 15.5 2.13 16.98L5.81 14.13Z" fill="#FBBC05"/>
    <path d="M12 5.36C13.62 5.36 15.07 5.92 16.22 7L19.4 3.82C17.46 2.02 14.97 1 12 1C7.74 1 3.95 3.39 2.13 7.02L5.81 9.87C6.7 7.29 9.14 5.36 12 5.36Z" fill="#EA4335"/>
  </svg>
);

function SigninForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const error = searchParams.get("error");
  const [localError, setLocalError] = useState(error || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLocalError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setLocalError("Invalid email or password. Please try again.");
      setIsLoading(false);
      return;
    }

    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const response = await fetch("/api/auth/session");
      const sessionData = await response.json();
      const userRole = sessionData?.user?.role?.toLowerCase();
      if (userRole) {
        router.push(`/dashboard/${userRole}`);
      } else {
        router.push("/auth/setup");
      }
    } catch {
      router.push("/auth/setup");
    }

    setIsLoading(false);
  };

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "var(--bg-void)" }}
    >
      {/* Left — decorative panel (desktop only) */}
      <div
        className="hidden lg:flex lg:w-[45%] relative overflow-hidden flex-col justify-between p-12"
        style={{
          background: "linear-gradient(160deg, var(--bg-surface) 0%, var(--bg-void) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {/* Cricket grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        {/* Glow */}
        <div
          className="absolute bottom-0 left-0 w-96 h-96 opacity-[0.07]"
          style={{ background: "radial-gradient(circle, var(--saffron-500) 0%, transparent 70%)" }}
        />

        {/* Logo */}
        <Link href="/" className="relative z-10">
          <div className="font-heading text-3xl tracking-widest" style={{ color: "var(--text-primary)" }}>
            TROVR<span style={{ color: "var(--saffron-500)" }}>.</span>
          </div>
          <div className="text-[9px] font-mono tracking-[0.2em] uppercase mt-1" style={{ color: "var(--text-disabled)" }}>
            Find Your Game. Get Found.
          </div>
        </Link>

        {/* Quote */}
        <div className="relative z-10">
          <div
            className="font-heading mb-3"
            style={{
              fontSize: "clamp(2rem, 3.5vw, 2.8rem)",
              color: "var(--text-primary)",
              lineHeight: "0.95",
            }}
          >
            YOUR NEXT CHAPTER<br />
            <span style={{ color: "var(--saffron-500)" }}>STARTS HERE.</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
            Every Indian cricket legend started somewhere. Trovr is where the next generation gets found.
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link href="/" className="lg:hidden inline-block mb-10">
            <div className="font-heading text-2xl tracking-widest" style={{ color: "var(--text-primary)" }}>
              TROVR<span style={{ color: "var(--saffron-500)" }}>.</span>
            </div>
          </Link>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="font-heading mb-2" style={{ fontSize: "clamp(2rem,5vw,2.8rem)", color: "var(--text-primary)", lineHeight: "0.95" }}>
              WELCOME BACK
            </h1>
            <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
              Sign in to continue to your dashboard.
            </p>
          </div>

          {/* Error */}
          {localError && (
            <div
              className="mb-6 p-4 rounded-2xl flex items-start gap-3 text-sm"
              style={{
                background: "rgba(220,53,69,0.08)",
                border: "1px solid rgba(220,53,69,0.20)",
                color: "#F06060",
              }}
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {localError}
            </div>
          )}

          {/* Google */}
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 mb-6"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "var(--text-primary)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.16)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.10)";
            }}
          >
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Divider */}
          <div className="relative flex items-center mb-6">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
            <span className="px-4 text-xs font-mono" style={{ color: "var(--text-disabled)" }}>OR</span>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
          </div>

          {/* Form */}
          <form onSubmit={handleCredentialsSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-2xl text-sm transition-all duration-200 outline-none"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "var(--text-primary)",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "var(--saffron-500)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(232,106,0,0.12)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-[0.1em] font-mono" style={{ color: "var(--text-tertiary)" }}>
                  Password
                </label>
                <Link href="/auth/forgot-password" className="text-xs transition-colors" style={{ color: "var(--saffron-400)" }}>
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 pr-12 rounded-2xl text-sm transition-all duration-200 outline-none"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "var(--text-primary)",
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "var(--saffron-500)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(232,106,0,0.12)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "var(--text-disabled)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-disabled)"; }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 mt-2"
              style={{
                background: "var(--saffron-500)",
                boxShadow: "0 4px 20px rgba(232,106,0,0.30)",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--saffron-400)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--saffron-500)"; }}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm" style={{ color: "var(--text-tertiary)" }}>
            Don't have an account?{" "}
            <Link
              href="/auth/signup"
              className="font-semibold transition-colors"
              style={{ color: "var(--text-primary)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--saffron-400)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-primary)"; }}
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SigninPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-void)" }}>
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--saffron-500)" }} />
      </div>
    }>
      <SigninForm />
    </Suspense>
  );
}