"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { User, Star, Shield, GraduationCap, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { signIn } from "next-auth/react";

function SignupForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const initialRole = searchParams.get("role") || "";
  const initialStep = Number(searchParams.get("step")) || 1;

  const [step, setStep] = useState(initialStep);
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRoleSelect = (selectedRole: string) => {
    setRole(selectedRole);
    setStep(2);
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API call for email signup
    console.log("Signing up with", email, password, role);
    setStep(3);
  };

  const roles = [
    { id: "player", title: "I'm a Cricketer", desc: "Build your profile and get discovered", icon: <User className="w-8 h-8" /> },
    { id: "coach", title: "I'm a Coach", desc: "Train and manage players", icon: <Star className="w-8 h-8" /> },
    { id: "scout", title: "I'm a Scout / Recruiter", desc: "Discover and shortlist talent", icon: <Shield className="w-8 h-8" /> },
    { id: "academy", title: "I'm an Academy", desc: "Manage roster, verify players", icon: <GraduationCap className="w-8 h-8" /> },
  ];

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [gender, setGender] = useState("");
  const [playerRole, setPlayerRole] = useState("BATSMAN");
  const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const { registerUser } = await import("@/app/actions/auth");
    const result = await registerUser({
      email,
      password,
      name,
      role: role.toUpperCase(),
      location,
      gender: gender || undefined,
      playerRole: role === "player" ? playerRole.toUpperCase() : undefined
    });

    if (result.error) {
      alert(result.error);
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

    // Scouts and coaches go to professional details first
        if (result.requiresApproval) {
      window.location.href = "/auth/professional-details";
    } else if (result.requiresPayment) {
      window.location.href = "/auth/academy-subscribe";
    } else {
      window.location.href = `/dashboard/${role.toLowerCase()}`;
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="absolute top-8 left-8 text-2xl font-heading font-bold text-foreground">
        Trovr<span className="text-accent">.</span>
      </Link>

      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8 flex items-center justify-between">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center w-full">
               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${step >= i ? "bg-accent border-accent text-accent-foreground" : "border-border text-muted-foreground"}`}>
                {i}
              </div>
              {i < 3 && (
                <div className={`flex-1 h-1 mx-2 rounded-full ${step > i ? "bg-accent" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Role Selection */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h1 className="font-heading text-3xl font-bold mb-2">Create your account</h1>
              <p className="text-muted-foreground">Join Trovr and get found.</p>
            </div>

            <Button 
              variant="outline" 
              className="w-full h-14 text-lg font-bold flex items-center justify-center gap-3 border-border hover:bg-muted mb-6"
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              disabled={isSubmitting}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.89 16.79 15.75 17.55V20.33H19.32C21.41 18.4 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
                <path d="M12 23C14.97 23 17.46 22.02 19.32 20.33L15.75 17.55C14.74 18.23 13.48 18.64 12 18.64C9.14 18.64 6.7 16.71 5.81 14.13H2.13V16.98C3.95 20.61 7.74 23 12 23Z" fill="#34A853"/>
                <path d="M5.81 14.13C5.58 13.44 5.45 12.73 5.45 12C5.45 11.27 5.58 10.56 5.81 9.87V7.02H2.13C1.39 8.5 0.96 10.2 0.96 12C0.96 13.8 1.39 15.5 2.13 16.98L5.81 14.13Z" fill="#FBBC05"/>
                <path d="M12 5.36C13.62 5.36 15.07 5.92 16.22 7L19.4 3.82C17.46 2.02 14.97 1 12 1C7.74 1 3.95 3.39 2.13 7.02L5.81 9.87C6.7 7.29 9.14 5.36 12 5.36Z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </Button>

            <div className="relative my-8 max-w-md mx-auto">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border"></span>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or sign up with email</span>
              </div>
            </div>

            <div className="text-center mb-6">
              <h2 className="font-heading text-xl font-bold">Select your role to continue</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roles.map((r) => (
                <Card 
                  key={r.id} 
                  className={`p-6 cursor-pointer border-2 transition-all hover:border-accent ${role === r.id ? "border-accent bg-accent/5" : "border-border"}`}
                  onClick={() => handleRoleSelect(r.id)}
                >
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className={`p-4 rounded-full ${role === r.id ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                      {r.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{r.title}</h3>
                      {r.desc && <p className="text-sm text-muted-foreground">{r.desc}</p>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Auth Method */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-md mx-auto">
            <button onClick={() => setStep(1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
              <ArrowLeft className="w-4 h-4" /> Back to roles
            </button>
            <div className="text-center mb-8">
              <h1 className="font-heading text-3xl font-bold mb-2">Create your account</h1>
              <p className="text-muted-foreground">You selected: <span className="capitalize font-semibold text-foreground">{role}</span></p>
            </div>

            <div className="flex flex-col gap-4">
              <form onSubmit={handleEmailSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <Button type="submit" className="w-full h-12 text-base bg-accent hover:bg-accent/90 text-accent-foreground font-bold">
                  Continue Setup
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Step 3: Profile Setup */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-md mx-auto">
            <div className="text-center mb-8">
              <h1 className="font-heading text-3xl font-bold mb-2">Almost there!</h1>
              <p className="text-muted-foreground">Let's set up your {role} profile.</p>
            </div>

            <form className="space-y-4" onSubmit={handleFinalSubmit}>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Virat Kohli" required value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">City, State</Label>
                <Input id="location" placeholder="Delhi, DL" required value={location} onChange={(e) => setLocation(e.target.value)} disabled={isSubmitting} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <select id="gender" value={gender} onChange={(e) => setGender(e.target.value)} disabled={isSubmitting} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                  <option value="">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              
              {role === "player" && (
                <div className="space-y-2">
                  <Label htmlFor="playerRole">Primary Role</Label>
                  <select id="playerRole" value={playerRole} onChange={(e) => setPlayerRole(e.target.value)} disabled={isSubmitting} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="BATSMAN">Batsman</option>
                    <option value="BOWLER">Bowler</option>
                    <option value="ALL_ROUNDER">All Rounder</option>
                    <option value="WICKET_KEEPER">Wicket Keeper</option>
                  </select>
                </div>
              )}

              <Button type="submit" disabled={isSubmitting} className="w-full h-12 text-base mt-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold group">
                {isSubmitting ? "Creating Account..." : (
                  <>Go to Dashboard <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                )}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignupForm />
    </Suspense>
  );
}
