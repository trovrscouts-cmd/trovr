"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { User, Star, Shield, GraduationCap, ArrowRight, ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";

const ROLES = [
  { id: "player",  label: "Cricketer",         desc: "Build your profile and get discovered", icon: <User className="w-6 h-6" />,         color: "var(--jade-500)",   bg: "rgba(13,160,80,0.10)",  border: "rgba(13,160,80,0.30)" },
  { id: "coach",   label: "Coach",              desc: "Train players, track their progress",   icon: <Star className="w-6 h-6" />,         color: "var(--saffron-500)", bg: "rgba(232,106,0,0.10)",  border: "rgba(232,106,0,0.30)" },
  { id: "scout",   label: "Scout / Recruiter",  desc: "Discover and shortlist talent",         icon: <Shield className="w-6 h-6" />,       color: "var(--role-scout)",  bg: "rgba(59,130,246,0.10)", border: "rgba(59,130,246,0.30)" },
  { id: "academy", label: "Academy",            desc: "Manage roster and post trials",         icon: <GraduationCap className="w-6 h-6" />, color: "var(--gold-500)",   bg: "rgba(245,184,0,0.10)",  border: "rgba(245,184,0,0.30)" },
];

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.89 16.79 15.75 17.55V20.33H19.32C21.41 18.4 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
    <path d="M12 23C14.97 23 17.46 22.02 19.32 20.33L15.75 17.55C14.74 18.23 13.48 18.64 12 18.64C9.14 18.64 6.7 16.71 5.81 14.13H2.13V16.98C3.95 20.61 7.74 23 12 23Z" fill="#34A853"/>
    <path d="M5.81 14.13C5.58 13.44 5.45 12.73 5.45 12C5.45 11.27 5.58 10.56 5.81 9.87V7.02H2.13C1.39 8.5 0.96 10.2 0.96 12C0.96 13.8 1.39 15.5 2.13 16.98L5.81 14.13Z" fill="#FBBC05"/>
    <path d="M12 5.36C13.62 5.36 15.07 5.92 16.22 7L19.4 3.82C17.46 2.02 14.97 1 12 1C7.74 1 3.95 3.39 2.13 7.02L5.81 9.87C6.7 7.29 9.14 5.36 12 5.36Z" fill="#EA4335"/>
  </svg>
);

function SignupForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialRole = searchParams.get("role") || "";
  const initialStep = Number(searchParams.get("step")) || 1;

  const [step, setStep] = useState(initialStep);
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [gender, setGender] = useState("");
  const [playerRole, setPlayerRole] = useState("BATTING");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedRole = ROLES.find(r => r.id === role);

  const handleRoleSelect = (id: string) => {
    setRole(id);
    setStep(2);
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const { registerUser } = await import("@/app/actions/auth");
    const result = await registerUser({
      email,
      password,
      name,
      role: role.toUpperCase(),
      location,
      gender: gender || undefined,
      playerRole: role === "player" ? playerRole.toUpperCase() : undefined,
    });

    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    const signInResult = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (signInResult?.error) {
      alert("Account created! Please sign in.");
      router.push("/auth/signin");
      setIsSubmitting(false);
      return;
    }

    await new Promise(r => setTimeout(r, 500));

    if (result.requiresApproval) {
      window.location.href = "/auth/professional-details";
    } else if (result.requiresPayment) {
      window.location.href = "/auth/academy-subscribe";
    } else {
      window.location.href = `/dashboard/${role.toLowerCase()}`;
    }

    setIsSubmitting(false);
  };

  const inputStyle = {
    background: "var(--bg-elevated)",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "var(--text-primary)",
  };

  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "var(--saffron-500)";
    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(232,106,0,0.12)";
  };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
    e.currentTarget.style.boxShadow = "none";
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: "var(--bg-void)" }}>

      {/* Logo */}
      <Link href="/" className="absolute top-6 left-6">
        <div className="font-heading text-2xl tracking-widest" style={{ color: "var(--text-primary)" }}>
          TROVR<span style={{ color: "var(--saffron-500)" }}>.</span>
        </div>
      </Link>

      <div className="w-full max-w-2xl">

        {/* Progress */}
        <div className="flex items-center gap-0 mb-12 max-w-xs mx-auto">
          {[1, 2, 3].map((n, i) => (
            <div key={n} className="flex items-center flex-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 flex-shrink-0"
                style={{
                  background: step >= n ? "var(--saffron-500)" : "rgba(255,255,255,0.06)",
                  color: step >= n ? "white" : "var(--text-disabled)",
                  border: step >= n ? "none" : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {n}
              </div>
              {i < 2 && (
                <div
                  className="flex-1 h-px mx-2 transition-all duration-500"
                  style={{ background: step > n ? "var(--saffron-500)" : "rgba(255,255,255,0.08)" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* STEP 1 — Role */}
        {step === 1 && (
          <div>
            <div className="text-center mb-10">
              <h1 className="font-heading mb-2" style={{ fontSize: "clamp(2rem,5vw,3rem)", color: "var(--text-primary)", lineHeight: "0.95" }}>
                JOIN TROVR
              </h1>
              <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
                Start with Google, or select your role to sign up with email.
              </p>
            </div>

            {/* Google */}
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-sm font-medium transition-all duration-200 mb-8"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)", color: "var(--text-primary)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)"; }}
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <div className="relative flex items-center mb-8">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
              <span className="px-4 text-xs font-mono" style={{ color: "var(--text-disabled)" }}>OR SELECT A ROLE</span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
            </div>

            {/* Role grid */}
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleSelect(r.id)}
                  className="group p-5 rounded-2xl text-left transition-all duration-200 active:scale-[0.98]"
                  style={{
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = r.border;
                    (e.currentTarget as HTMLButtonElement).style.background = r.bg;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.06)";
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.025)";
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                    style={{ background: r.bg, color: r.color }}
                  >
                    {r.icon}
                  </div>
                  <div className="font-heading text-lg mb-0.5" style={{ color: "var(--text-primary)" }}>
                    {r.label.toUpperCase()}
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                    {r.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 — Email + Password */}
        {step === 2 && (
          <div className="max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-2 text-xs mb-8 transition-colors font-mono uppercase tracking-widest"
              style={{ color: "var(--text-disabled)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--text-disabled)"; }}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>

            {selectedRole && (
              <div
                className="flex items-center gap-3 p-4 rounded-2xl mb-8"
                style={{ background: selectedRole.bg, border: `1px solid ${selectedRole.border}` }}
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.10)", color: selectedRole.color }}>
                  {selectedRole.icon}
                </div>
                <div>
                  <div className="font-heading text-base" style={{ color: selectedRole.color }}>{selectedRole.label.toUpperCase()}</div>
                  <div className="text-xs" style={{ color: "var(--text-tertiary)" }}>{selectedRole.desc}</div>
                </div>
              </div>
            )}

            <h1 className="font-heading mb-2" style={{ fontSize: "clamp(1.8rem,4vw,2.5rem)", color: "var(--text-primary)", lineHeight: "0.95" }}>
              CREATE ACCOUNT
            </h1>
            <p className="text-sm mb-8" style={{ color: "var(--text-tertiary)" }}>Enter your email and set a password.</p>

            <form onSubmit={handleEmailSignup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full py-3.5 px-4 rounded-2xl text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    required
                    minLength={8}
                    className="w-full py-3.5 px-4 pr-12 rounded-2xl text-sm outline-none transition-all"
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--text-disabled)" }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all duration-200 active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
                style={{ background: "var(--saffron-500)", boxShadow: "0 4px 20px rgba(232,106,0,0.30)" }}
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* STEP 3 — Profile */}
        {step === 3 && (
          <div className="max-w-md mx-auto">
            <h1 className="font-heading mb-2" style={{ fontSize: "clamp(1.8rem,4vw,2.5rem)", color: "var(--text-primary)", lineHeight: "0.95" }}>
              ALMOST THERE
            </h1>
            <p className="text-sm mb-8" style={{ color: "var(--text-tertiary)" }}>
              Tell us a little about yourself.
            </p>

            {error && (
              <div className="mb-6 p-4 rounded-2xl text-sm" style={{ background: "rgba(220,53,69,0.08)", border: "1px solid rgba(220,53,69,0.20)", color: "#F06060" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleFinalSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>Full Name *</label>
                <input
                  type="text"
                  placeholder="Your full name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-2xl text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>City, State *</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, Maharashtra"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-2xl text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-2xl text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                >
                  <option value="">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              {role === "player" && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.1em] mb-2 font-mono" style={{ color: "var(--text-tertiary)" }}>Primary Role</label>
                  <select
                    value={playerRole}
                    onChange={(e) => setPlayerRole(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-2xl text-sm outline-none transition-all"
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  >
                    <option value="BATTING">Batsman</option>
                    <option value="BOWLING">Bowler</option>
                    <option value="BOTH">All Rounder</option>
                    <option value="WICKETKEEPER_BATTING">Wicketkeeper</option>
                  </select>
                </div>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all duration-200 active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
                style={{ background: "var(--saffron-500)", boxShadow: "0 4px 20px rgba(232,106,0,0.30)" }}
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {isSubmitting ? "Creating your account..." : "Create Account →"}
              </button>
            </form>
          </div>
        )}

        {/* Sign in link */}
        {step === 1 && (
          <p className="text-center mt-8 text-sm" style={{ color: "var(--text-tertiary)" }}>
            Already have an account?{" "}
            <Link href="/auth/signin" className="font-semibold" style={{ color: "var(--text-primary)" }}>
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-void)" }}>
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--saffron-500)" }} />
      </div>
    }>
      <SignupForm />
    </Suspense>
  );
}