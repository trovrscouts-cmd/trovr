"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { setRole } from "@/app/actions/setup";
import { User, Star, Shield, GraduationCap, AlertCircle } from "lucide-react";

const roles = [
  {
    id: "PLAYER",
    label: "I'm a Cricketer",
    desc: "Build your profile, upload clips, get discovered",
    icon: <User className="w-8 h-8" />,
    color: "border-[#22C55E] bg-[#22C55E]/10 text-[#22C55E]"
  },
  {
    id: "COACH",
    label: "I'm a Coach",
    desc: "Train players, track their progress, get verified",
    icon: <Star className="w-8 h-8" />,
    color: "border-[#FF6B1A] bg-[#FF6B1A]/10 text-[#FF6B1A]"
  },
  {
    id: "SCOUT",
    label: "I'm a Scout / Recruiter",
    desc: "Discover talent, shortlist players, post trials",
    icon: <Shield className="w-8 h-8" />,
    color: "border-[#378ADD] bg-[#378ADD]/10 text-[#378ADD]"
  },
  {
    id: "ACADEMY",
    label: "I'm an Academy",
    desc: "Manage your roster, verify players, post trials",
    icon: <GraduationCap className="w-8 h-8" />,
    color: "border-[#F5C842] bg-[#F5C842]/10 text-[#F5C842]"
  },
];

export default function SetupPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const selectedRoleData = roles.find(r => r.id === selectedRole);

  const handleContinue = () => {
    if (!selectedRole) {
      setError("Please select a role to continue.");
      return;
    }
    setError("");
    setConfirmed(true);
  };

  const handleBack = () => {
    setConfirmed(false);
    setError("");
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await setRole(selectedRole);
      if (res.success) {
                if (res.requiresProfessionalDetails) {
          await new Promise(r => setTimeout(r, 500));
          window.location.href = "/auth/professional-details";
        } else if (res.requiresPayment) {
          await new Promise(r => setTimeout(r, 500));
          window.location.href = "/auth/academy-subscribe";
        } else {
          window.location.href = `/dashboard/${selectedRole.toLowerCase()}`;
        }
      } else {
        setError(res.error || "Failed to set role. Please try again.");
        setLoading(false);
      }
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  };

  // Confirmation screen
  if (confirmed && selectedRoleData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D1F0F] p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="font-heading text-4xl font-bold text-white mb-3">
              Confirm Your Role
            </h1>
            <p className="text-[#8B949E]">
              Please confirm — you cannot change this later.
            </p>
          </div>

          <div className={`p-6 rounded-2xl border-2 mb-6 ${selectedRoleData.color}`}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center">
                {selectedRoleData.icon}
              </div>
              <div>
                <h2 className="font-bold text-xl text-white">{selectedRoleData.label}</h2>
                <p className="text-[#8B949E] text-sm">{selectedRoleData.desc}</p>
              </div>
            </div>
          </div>

          {(selectedRole === "SCOUT" || selectedRole === "COACH") && (
            <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF6B1A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[#FF6B1A] font-bold text-sm">Verification Required</p>
                <p className="text-[#8B949E] text-xs mt-1">
                  Scout and Coach accounts require admin approval before you can access your dashboard. 
                  You will need to submit your professional details and ID proof.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleBack}
              disabled={loading}
              className="flex-1 py-4 border border-[#1E3320] text-[#8B949E] hover:text-white hover:border-[#FF6B1A]/50 font-bold text-lg rounded-xl transition-all"
            >
              ← Go Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-4 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold text-lg rounded-xl disabled:opacity-40 transition-all"
            >
              {loading ? "Setting up..." : "Confirm →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Role selection screen
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0D1F0F] p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <h1 className="font-heading text-4xl font-bold text-white mb-3">
            Welcome to Trovr<span className="text-[#FF6B1A]">.</span>
          </h1>
          <p className="text-[#8B949E] text-lg">
            {session?.user?.name ? `Hi ${session.user.name}! ` : ""}Select your role to set up your account.
          </p>
          <p className="text-[#8B949E] text-sm mt-2">
            You can review your selection before confirming.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={`p-6 rounded-2xl border-2 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${
                selectedRole === r.id
                  ? r.color
                  : "border-[#1E3320] bg-[#152018] text-white hover:border-[#FF6B1A]/50"
              }`}
            >
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${
                selectedRole === r.id ? "bg-white/10" : "bg-[#1E3320]"
              }`}>
                {r.icon}
              </div>
              <h3 className="font-bold text-lg text-white mb-1">{r.label}</h3>
              <p className="text-sm text-[#8B949E]">{r.desc}</p>
            </button>
          ))}
        </div>

        <button
          onClick={handleContinue}
          disabled={!selectedRole}
          className="w-full py-4 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold text-lg rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}