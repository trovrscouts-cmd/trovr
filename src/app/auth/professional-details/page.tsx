"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload, X, CheckCircle2, FileText, User, Building } from "lucide-react";
import { useSession } from "next-auth/react";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand",
  "Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan",
  "Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal"
];

export default function ProfessionalDetailsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const role = (session?.user as any)?.role;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [idProofFile, setIdProofFile] = useState<File | null>(null);
  const [idProofPreview, setIdProofPreview] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    gender: "",
    city: "",
    state: "",
    yearsOfExperience: "",
    organization: "",
    jobTitle: "",
  });

  // Autofill name from session once loaded
  useEffect(() => {
    if (session?.user?.name && !form.name) {
      setForm(f => ({ ...f, name: session.user!.name || "" }));
    }
  }, [session]);

  const validatePhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, "");
    // Indian mobile: 10 digits starting with 6-9
    return /^[6-9]\d{9}$/.test(cleaned);
  };

  const handleFileSelect = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB");
      return;
    }
    setIdProofFile(file);
    setIdProofPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) { setError("Full name is required"); return; }
    if (!form.phone.trim()) { setError("Phone number is required"); return; }
    if (!validatePhone(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9)");
      return;
    }
    if (!form.city.trim()) { setError("City is required"); return; }
    if (!form.state) { setError("State is required"); return; }
    if (!form.organization.trim()) { setError("Organization is required"); return; }
    if (!form.jobTitle.trim()) { setError("Job title is required"); return; }
    if (!idProofFile) { setError("Please upload a verification document"); return; }

    setLoading(true);

    try {
      setUploadingFile(true);
      const uploadFormData = new FormData();
      uploadFormData.append("file", idProofFile);
      uploadFormData.append("folder", "trovr/id-proofs");
      uploadFormData.append("resourceType", "image");

      const uploadRes = await fetch("/api/upload", { method: "POST", body: uploadFormData });
      const uploadData = await uploadRes.json();
      setUploadingFile(false);

      if (!uploadRes.ok) {
        setError(uploadData.error || "Failed to upload document. Please try again.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/auth/save-professional-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone.replace(/\D/g, ""),
          gender: form.gender,
          city: form.city,
          state: form.state,
          yearsOfExperience: form.yearsOfExperience,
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
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF6B1A]" />
      </div>
    );
  }

  const roleLabel = role === "SCOUT" ? "Scout / Recruiter" : "Coach";
  const roleEmoji = role === "SCOUT" ? "🔍" : "🎯";
  const roleColor = role === "SCOUT" ? "text-[#378ADD]" : "text-[#FF6B1A]";

  return (
    <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">{roleEmoji}</div>
          <h1 className="font-heading text-3xl font-bold text-white mb-2">
            Complete Your <span className={roleColor}>{roleLabel}</span> Profile
          </h1>
          <p className="text-[#8B949E]">
            We verify all {roleLabel.toLowerCase()} accounts to protect our players.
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
                <div className="flex gap-1">
                  <span className="flex items-center px-3 bg-[#0D1F0F] border border-[#1E3320] rounded-xl text-[#8B949E] text-sm flex-shrink-0">+91</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                    placeholder="9876543210"
                    className="flex-1 bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                    required
                  />
                </div>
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

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#8B949E] text-xs font-medium">City *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                  placeholder="e.g. Mumbai"
                  className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#8B949E] text-xs font-medium">State *</label>
                <select
                  value={form.state}
                  onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                  className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                  required
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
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
                placeholder={role === "SCOUT" ? "e.g. Mumbai Indians, BCCI" : "e.g. MRF Pace Academy, NCA Bangalore"}
                className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#8B949E] text-xs font-medium">
                  {role === "SCOUT" ? "Your Role / Designation *" : "Your Coaching Role *"}
                </label>
                <input
                  type="text"
                  value={form.jobTitle}
                  onChange={e => setForm(f => ({ ...f, jobTitle: e.target.value }))}
                  placeholder={role === "SCOUT" ? "e.g. Talent Scout" : "e.g. Head Coach, Batting Coach"}
                  className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#8B949E] text-xs font-medium">Years of Experience</label>
                <input
                  type="number"
                  value={form.yearsOfExperience}
                  onChange={e => setForm(f => ({ ...f, yearsOfExperience: e.target.value }))}
                  placeholder="e.g. 5"
                  min="0"
                  max="50"
                  className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF6B1A] transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Verification Document */}
          <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-5 space-y-4">
            <h2 className="text-white font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#FF6B1A]" /> Verification Document *
            </h2>
            <p className="text-[#8B949E] text-xs leading-relaxed">
              Upload something that proves your professional role — an institute ID card, employment letter, accreditation certificate, or any official document showing your connection to cricket.
            </p>

            {!idProofPreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-[#1E3320] rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-[#FF6B1A]/50 hover:bg-[#FF6B1A]/5 transition-all"
              >
                <Upload className="w-8 h-8 text-[#8B949E]" />
                <div className="text-center">
                  <p className="text-white text-sm font-medium">Click to upload document</p>
                  <p className="text-[#8B949E] text-xs mt-1">JPG, PNG — max 10MB</p>
                </div>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={idProofPreview}
                  alt="Document preview"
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
              accept="image/*"
              className="hidden"
              onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
          </div>

          <div className="flex items-start gap-3 px-1">
            <div className="p-1.5 bg-[#22C55E]/10 rounded-lg flex-shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
            </div>
            <p className="text-[#8B949E] text-xs leading-relaxed">
              Your documents are stored securely and only viewed by Trovr admin for verification. They are never shared with players or other users.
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
            ) : "Submit for Review →"}
          </button>
        </form>
      </div>
    </div>
  );
}