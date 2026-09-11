"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload, X, CheckCircle2, FileText, User, Building, Phone, MapPin } from "lucide-react";
import { useSession } from "next-auth/react";

export default function ProfessionalDetailsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [idProofFile, setIdProofFile] = useState<File | null>(null);
  const [idProofPreview, setIdProofPreview] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: session?.user?.name || "",
    phone: "",
    gender: "",
    organization: "",
    jobTitle: "",
  });

  const handleFileSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB");
      return;
    }
    setIdProofFile(file);
    const url = URL.createObjectURL(file);
    setIdProofPreview(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) { setError("Full name is required"); return; }
    if (!form.phone.trim()) { setError("Phone number is required"); return; }
    if (!form.organization.trim()) { setError("Organization/Company is required"); return; }
    if (!form.jobTitle.trim()) { setError("Job title is required"); return; }
    if (!idProofFile) { setError("Please upload an ID proof or employment document"); return; }

    setLoading(true);

    try {
      // Upload ID proof first
      setUploadingFile(true);
      const uploadFormData = new FormData();
      uploadFormData.append("file", idProofFile);
      uploadFormData.append("folder", "trovr/id-proofs");
      uploadFormData.append("resourceType", "image");

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const uploadData = await uploadRes.json();
      setUploadingFile(false);

      if (!uploadRes.ok) {
        setError(uploadData.error || "Failed to upload document. Please try again.");
        setLoading(false);
        return;
      }

      // Save all details
      const res = await fetch("/api/auth/save-professional-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          gender: form.gender,
          organization: form.organization,
          jobTitle: form.jobTitle,
          idProofUrl: uploadData.url,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save details. Please try again.");
        setLoading(false);
        return;
      }

      router.push("/pending-approval");
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const roleLabel = role === "SCOUT" ? "Scout / Recruiter" : "Coach";
  const roleColor = role === "SCOUT" ? "text-[#378ADD]" : "text-[#FF6B1A]";
  const roleEmoji = role === "SCOUT" ? "🔍" : "🎯";

  return (
    <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">{roleEmoji}</div>
          <h1 className="font-heading text-3xl font-bold text-white mb-2">
            Complete Your <span className={roleColor}>{roleLabel}</span> Profile
          </h1>
          <p className="text-[#8B949E]">
            We verify all {roleLabel.toLowerCase()} accounts to protect our players.
            This takes less than 2 minutes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
              {error}
            </div>
          )}

          {/* Personal Details */}
          <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 space-y-4">
            <h2 className="text-white font-bold flex items-center gap-2">
              <User className="w-4 h-4 text-[#FF6B1A]" /> Personal Details
            </h2>

            <div className="space-y-1">
              <label className="text-[#8B949E] text-xs font-medium">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Your full legal name"
                className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#8B949E] text-xs font-medium">Phone Number *</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#8B949E] text-xs font-medium">Gender</label>
                <select
                  value={form.gender}
                  onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                  className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                >
                  <option value="">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Professional Details */}
          <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 space-y-4">
            <h2 className="text-white font-bold flex items-center gap-2">
              <Building className="w-4 h-4 text-[#FF6B1A]" /> Professional Details
            </h2>

            <div className="space-y-1">
              <label className="text-[#8B949E] text-xs font-medium">
                {role === "SCOUT" ? "Organization / Club / Franchise *" : "Academy / Club / Institution *"}
              </label>
              <input
                type="text"
                value={form.organization}
                onChange={e => setForm(f => ({ ...f, organization: e.target.value }))}
                placeholder={role === "SCOUT" ? "e.g. Mumbai Indians, Delhi Capitals, BCCI" : "e.g. MRF Pace Academy, NCA Bangalore"}
                className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[#8B949E] text-xs font-medium">
                {role === "SCOUT" ? "Your Role / Designation *" : "Your Coaching Role *"}
              </label>
              <input
                type="text"
                value={form.jobTitle}
                onChange={e => setForm(f => ({ ...f, jobTitle: e.target.value }))}
                placeholder={role === "SCOUT" ? "e.g. Talent Scout, Head of Recruitment" : "e.g. Head Coach, Batting Coach, Bowling Coach"}
                className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                required
              />
            </div>
          </div>

          {/* ID Proof Upload */}
          <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 space-y-4">
            <h2 className="text-white font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#FF6B1A]" /> Verification Document *
            </h2>
            <p className="text-[#8B949E] text-xs leading-relaxed">
              Upload any one of the following: Government ID (Aadhaar, PAN, Passport), 
              Employment letter, Accreditation card, or any document proving your professional role in cricket.
            </p>

            {!idProofPreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-[#1E3320] rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-[#FF6B1A]/50 hover:bg-[#FF6B1A]/5 transition-all"
              >
                <Upload className="w-8 h-8 text-[#8B949E]" />
                <div className="text-center">
                  <p className="text-white text-sm font-medium">Click to upload document</p>
                  <p className="text-[#8B949E] text-xs mt-1">JPG, PNG, or PDF — max 10MB</p>
                </div>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={idProofPreview}
                  alt="ID Proof preview"
                  className="w-full max-h-48 object-cover rounded-xl border border-[#1E3320]"
                />
                <button
                  type="button"
                  onClick={() => { setIdProofFile(null); setIdProofPreview(null); }}
                  className="absolute top-2 right-2 bg-black/70 hover:bg-black rounded-full p-1.5"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                <div className="flex items-center gap-2 mt-2">
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                  <p className="text-[#22C55E] text-xs">Document ready to upload</p>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
          </div>

          {/* Trust note */}
          <div className="flex items-start gap-3 px-1">
            <div className="p-1.5 bg-[#22C55E]/10 rounded-lg flex-shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
            </div>
            <p className="text-[#8B949E] text-xs leading-relaxed">
              Your documents are stored securely and only viewed by Trovr admin for verification purposes.
              They are never shared with players or other users.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-50 text-white font-bold text-lg rounded-xl transition-all active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {uploadingFile ? "Uploading document..." : "Submitting for review..."}
              </>
            ) : (
              "Submit for Review →"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}