"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { setRole } from "@/app/actions/setup";
import { User, Star, Shield, GraduationCap, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

const ROLES = [
  { id: "PLAYER",  label: "Cricketer",        desc: "Build your profile, upload clips, get discovered", icon: <User className="w-6 h-6" />,          color: "var(--jade-500)",   bg: "rgba(13,160,80,0.10)",  border: "rgba(13,160,80,0.30)" },
  { id: "COACH",   label: "Coach",             desc: "Train players, track their progress, get verified", icon: <Star className="w-6 h-6" />,          color: "var(--saffron-500)", bg: "rgba(232,106,0,0.10)",  border: "rgba(232,106,0,0.30)" },
  { id: "SCOUT",   label: "Scout / Recruiter", desc: "Discover talent, shortlist players, post trials",   icon: <Shield className="w-6 h-6" />,        color: "var(--role-scout)",  bg: "rgba(59,130,246,0.10)", border: "rgba(59,130,246,0.30)" },
  { id: "ACADEMY", label: "Academy",           desc: "Manage your roster, verify players, post trials",   icon: <GraduationCap className="w-6 h-6" />, color: "var(--gold-500)",   bg: "rgba(245,184,0,0.10)",  border: "rgba(245,184,0,0.30)" },
];

export default function SetupPage() {
  const { data: session } = useSession();
  const [selectedRole, setSelectedRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const selectedRoleData = ROLES.find(r => r.id === selectedRole);

  const handleContinue = () => {
    if (!selectedRole) { setError("Please select a role to continue."); return; }
    setError("");
    setConfirmed(true);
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

  if (confirmed && selectedRoleData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--bg-void)" }}>
        <div className="w-full max-w-md">
          <Link href="/" className="inline-block mb-12">
            <div className="font-heading text-2xl tracking-widest" style={{ color: "var(--text-primary)" }}>
              TROVR<span style={{ color: "var(--saffron-500)" }}>.</span>
            </div>
          </Link>

          <div className="mb-8">
            <h1 className="font-heading mb-2" style={{ fontSize: "clamp(2rem,5vw,3rem)", color: "var(--text-primary)", lineHeight: "0.95" }}>
              CONFIRM YOUR ROLE
            </h1>
            <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
              You cannot change this later.
            </p>
          </div>

          {/* Selected role card */}
          <div
            className="flex items-center gap-4 p-5 rounded-2xl mb-5"
            style={{ background: selectedRoleData.bg, border: `2px solid ${selectedRoleData.border}` }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.10)", color: selectedRoleData.color }}>
              {selectedRoleData.icon}
            </div>
            <div>
              <div className="font-heading text-xl" style={{ color: selectedRoleData.color }}>
                {selectedRoleData.label.toUpperCase()}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-tertiary)" }}>{selectedRoleData.desc}</div>
            </div>
          </div>

          {/* Verification notice for scout/coach */}
          {(selectedRole === "SCOUT" || selectedRole === "COACH") && (
            <div
              className="p-4 rounded-2xl mb-5 flex items-start gap-3"
              style={{ background: "rgba(232,106,0,0.08)", border: "1px solid rgba(232,106,0,0.20)" }}
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "var(--saffron-400)" }} />
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: "var(--saffron-400)" }}>Admin Verification Required</p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                  Scout and Coach accounts require admin approval. You'll need to submit professional details and ID proof before accessing your dashboard.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl mb-5 text-sm" style={{ background: "rgba(220,53,69,0.08)", border: "1px solid rgba(220,53,69,0.20)", color: "#F06060" }}>
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => { setConfirmed(false); setError(""); }}
              disabled={loading}
              className="flex-1 py-4 rounded-2xl text-sm font-medium transition-all"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-secondary)" }}
            >
              ← Go Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-4 rounded-2xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2"
              style={{ background: "var(--saffron-500)", boxShadow: "0 4px 20px rgba(232,106,0,0.30)" }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "Setting up..." : "Confirm →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--bg-void)" }}>
      <div className="w-full max-w-2xl">
        <Link href="/" className="inline-block mb-12">
          <div className="font-heading text-2xl tracking-widest" style={{ color: "var(--text-primary)" }}>
            TROVR<span style={{ color: "var(--saffron-500)" }}>.</span>
          </div>
        </Link>

        <div className="mb-10">
          <h1 className="font-heading mb-2" style={{ fontSize: "clamp(2rem,5vw,3rem)", color: "var(--text-primary)", lineHeight: "0.95" }}>
            {session?.user?.name ? `WELCOME, ${session.user.name.split(" ")[0].toUpperCase()}.` : "WHO ARE YOU?"}
          </h1>
          <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
            Select your role. You can review before confirming.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl mb-6 text-sm" style={{ background: "rgba(220,53,69,0.08)", border: "1px solid rgba(220,53,69,0.20)", color: "#F06060" }}>
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-8">
          {ROLES.map((r) => {
            const active = selectedRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className="p-5 rounded-2xl text-left transition-all duration-200 active:scale-[0.98]"
                style={{
                  background: active ? r.bg : "rgba(255,255,255,0.025)",
                  border: `1px solid ${active ? r.border : "rgba(255,255,255,0.06)"}`,
                }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)", color: active ? r.color : "var(--text-tertiary)" }}>
                  {r.icon}
                </div>
                <div className="font-heading text-lg mb-0.5" style={{ color: active ? r.color : "var(--text-primary)" }}>
                  {r.label.toUpperCase()}
                </div>
                <div className="text-xs" style={{ color: "var(--text-tertiary)" }}>{r.desc}</div>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleContinue}
          disabled={!selectedRole}
          className="w-full py-4 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.98]"
          style={{
            background: selectedRole ? "var(--saffron-500)" : "rgba(255,255,255,0.06)",
            boxShadow: selectedRole ? "0 4px 20px rgba(232,106,0,0.30)" : "none",
            color: selectedRole ? "white" : "var(--text-disabled)",
            cursor: selectedRole ? "pointer" : "not-allowed",
          }}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}