"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle } from "lucide-react";

function SigninForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const error = searchParams.get("error");
  const [localError, setLocalError] = useState(error || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

    // Wait briefly for session to propagate, then fetch it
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link href="/" className="absolute top-8 left-8 text-2xl font-heading font-bold text-foreground">
        Trovr<span className="text-accent">.</span>
      </Link>

      <div className="w-full max-w-md bg-card border border-border p-8 rounded-2xl shadow-xl">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to your Trovr account</p>
        </div>

        {localError && (
          <div className="mb-6 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3 text-destructive">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              {localError}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Button 
            variant="outline" 
            className="w-full h-12 text-base font-medium flex items-center justify-center gap-3 border-border hover:bg-muted"
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            disabled={isLoading}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.89 16.79 15.75 17.55V20.33H19.32C21.41 18.4 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
              <path d="M12 23C14.97 23 17.46 22.02 19.32 20.33L15.75 17.55C14.74 18.23 13.48 18.64 12 18.64C9.14 18.64 6.7 16.71 5.81 14.13H2.13V16.98C3.95 20.61 7.74 23 12 23Z" fill="#34A853"/>
              <path d="M5.81 14.13C5.58 13.44 5.45 12.73 5.81 9.87V7.02H2.13C1.39 8.5 0.96 10.2 0.96 12C0.96 13.8 1.39 15.5 2.13 16.98L5.81 14.13Z" fill="#FBBC05"/>
              <path d="M12 5.36C13.62 5.36 15.07 5.92 16.22 7L19.4 3.82C17.46 2.02 14.97 1 12 1C7.74 1 3.95 3.39 2.13 7.02L5.81 9.87C6.7 7.29 9.14 5.36 12 5.36Z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </Button>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <form onSubmit={handleCredentialsSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="you@example.com" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-[#FF6B1A] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Input 
                id="password" 
                type="password" 
                required 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                disabled={isLoading}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base bg-accent hover:bg-accent/90 text-accent-foreground font-bold mt-2"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/auth/signup" className="text-foreground font-semibold hover:text-accent transition-colors">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SigninPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SigninForm />
    </Suspense>
  );
}