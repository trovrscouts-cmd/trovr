"use client";

import { CheckCircle2, Mail, FileCheck, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";

export default function PendingApprovalClient({
  name,
  email,
  role,
  accountStatus,
  organization,
  jobTitle,
}: {
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  organization: string;
  jobTitle: string;
}) {
  const roleLabel = role === "SCOUT" ? "Scout / Recruiter" : "Coach";
  const roleEmoji = role === "SCOUT" ? "🔍" : "🎯";
  const isRejected = accountStatus === "REJECTED";

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  if (isRejected) {
    return (
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="text-5xl mb-6">❌</div>

          <h1 className="font-heading text-3xl font-bold text-white mb-3">
            Application Not Approved
          </h1>

          <p className="text-[#8B949E] mb-6 leading-relaxed">
            Unfortunately your {roleLabel} application was not approved.
            This may be due to insufficient verification documents.
          </p>

          <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-5 mb-6 text-left space-y-2">
            <p className="text-white font-bold text-sm">
              What you can do:
            </p>

            <p className="text-[#8B949E] text-sm">
              1. Email us at{" "}
              <a
                href="mailto:support@trovr.in"
                className="text-[#FF6B1A] hover:underline"
              >
                support@trovr.in
              </a>{" "}
              to appeal
            </p>

            <p className="text-[#8B949E] text-sm">
              2. Provide additional documentation
            </p>

            <p className="text-[#8B949E] text-sm">
              3. Re-apply with correct information
            </p>
          </div>

          <div className="flex gap-3">
            <a
              href="mailto:support@trovr.in?subject=Account Approval Appeal - Trovr"
              className="flex-1 py-3 bg-[#FF6B1A] text-white font-bold rounded-xl hover:bg-[#FF6B1A]/90 text-center text-sm"
            >
              Contact Support
            </a>

            <button
              onClick={handleSignOut}
              className="flex-1 py-3 border border-[#1E3320] text-[#8B949E] hover:text-white hover:border-[#FF6B1A]/50 font-medium rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-[#FF6B1A]/20"></div>

            <div className="absolute inset-0 rounded-full border-4 border-[#FF6B1A] border-t-transparent animate-spin"></div>

            <div className="absolute inset-0 flex items-center justify-center text-3xl">
              {roleEmoji}
            </div>
          </div>

          <h1 className="font-heading text-3xl font-bold text-white mb-2">
            Application Submitted!
          </h1>

          <p className="text-[#8B949E]">
            Hi {name.split(" ")[0]}! Your {roleLabel} application is under
            review.
          </p>
        </div>

        {/* Application summary */}
        <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 mb-4">
          <h3 className="text-white font-bold mb-3 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-[#22C55E]" />
            Your Application
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8B949E]">Name</span>
              <span className="text-white font-medium">{name}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-[#8B949E]">Role</span>
              <span className="text-white font-medium">{roleLabel}</span>
            </div>

            {organization && (
              <div className="flex justify-between">
                <span className="text-[#8B949E]">Organization</span>
                <span className="text-white font-medium">
                  {organization}
                </span>
              </div>
            )}

            {jobTitle && (
              <div className="flex justify-between">
                <span className="text-[#8B949E]">Designation</span>
                <span className="text-white font-medium">{jobTitle}</span>
              </div>
            )}
          </div>
        </div>

        {/* Status steps */}
        <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 mb-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#22C55E] flex-shrink-0" />

              <div>
                <p className="text-white text-sm font-medium">
                  Application submitted
                </p>

                <p className="text-[#8B949E] text-xs">
                  Your details and documents have been received
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full border-2 border-[#FF6B1A] flex-shrink-0 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-[#FF6B1A] animate-pulse"></div>
              </div>

              <div>
                <p className="text-white text-sm font-medium">
                  Admin reviewing your application
                </p>

                <p className="text-[#8B949E] text-xs">
                  Usually within 24 hours on working days
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full border-2 border-[#1E3320] flex-shrink-0"></div>

              <div>
                <p className="text-[#8B949E] text-sm font-medium">
                  Dashboard access granted
                </p>

                <p className="text-[#8B949E] text-xs">
                  You will be notified when approved
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#152018] border border-[#1E3320] rounded-xl p-4 mb-4">
          <div className="flex items-start gap-2">
            <Mail className="w-4 h-4 text-[#FF6B1A] flex-shrink-0 mt-0.5" />

            <p className="text-[#8B949E] text-xs leading-relaxed">
              You will receive an email at{" "}
              <strong className="text-white">{email}</strong> once your
              application is reviewed. Sign back in to access your dashboard
              after approval.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/"
            className="flex-1 py-3 border border-[#1E3320] text-[#8B949E] hover:text-white hover:border-[#FF6B1A]/50 font-medium rounded-xl text-center transition-colors text-sm"
          >
            Go to Homepage
          </Link>

          <button
            onClick={handleSignOut}
            className="flex-1 py-3 bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 text-[#FF6B1A] font-medium rounded-xl hover:bg-[#FF6B1A]/20 transition-colors text-sm flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <p className="text-center text-[#8B949E] text-xs mt-4">
          Questions?{" "}
          <a
            href="mailto:support@trovr.in"
            className="text-[#FF6B1A] hover:underline"
          >
            support@trovr.in
          </a>
        </p>
      </div>
    </div>
  );
}