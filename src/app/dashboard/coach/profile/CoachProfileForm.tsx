"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateCoachProfile } from "@/app/actions/coach";
import { Loader2, Plus, X, Award, CheckCircle2, AlertCircle } from "lucide-react";
import FileUpload from "@/components/ui/FileUpload";

interface Certification {
  name: string;
  issuingBody: string;
  year: string;
}

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand",
  "Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan",
  "Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal"
];

export default function CoachProfileForm({
  user,
  profile,
}: {
  user: { name: string; image: string; phone?: string; gender?: string; city?: string; state?: string; };
  profile: any;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileImage, setProfileImage] = useState(user.image || "");

  const initialCerts: Certification[] = profile.certifications
    ? JSON.parse(profile.certifications)
    : [];

  const [certifications, setCertifications] = useState<Certification[]>(
    initialCerts.length > 0 ? initialCerts : [{ name: "", issuingBody: "", year: "" }]
  );

  const addCertification = () => setCertifications([...certifications, { name: "", issuingBody: "", year: "" }]);
  const removeCertification = (i: number) => setCertifications(certifications.filter((_, idx) => idx !== i));
  const updateCertification = (i: number, field: keyof Certification, value: string) => {
    const updated = [...certifications];
    updated[i][field] = value;
    setCertifications(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    data.image = profileImage;
    const validCerts = certifications.filter(c => c.name.trim() !== "");
    (data as any).certifications = JSON.stringify(validCerts);

    if (!data.name) {
      setMessage({ type: "error", text: "Full name is required." });
      setIsSubmitting(false);
      return;
    }

    const result = await updateCoachProfile(data);
    setMessage(result.success
      ? { type: "success", text: "Profile updated successfully!" }
      : { type: "error", text: result.error || "Failed to update profile." }
    );
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div className={`p-4 rounded-lg flex items-start gap-2 ${
          message.type === "success"
            ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20"
            : "bg-red-500/10 text-red-400 border border-red-500/20"
        }`}>
          {message.type === "success"
            ? <CheckCircle2 className="w-5 h-5 shrink-0" />
            : <AlertCircle className="w-5 h-5 shrink-0" />}
          <p className="text-sm">{message.text}</p>
        </div>
      )}

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input name="name" defaultValue={user.name} required />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <div className="flex gap-1">
                <span className="flex items-center px-3 bg-[#0D1F0F] border border-[#1E3320] rounded-lg text-[#8B949E] text-sm">+91</span>
                <Input name="phone" defaultValue={user.phone?.replace("91", "") || ""} placeholder="9876543210" maxLength={10} className="flex-1" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Specialization</Label>
              <select name="specialization" defaultValue={profile.specialization || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">Select Specialization</option>
                <option value="Batting Coach">Batting Coach</option>
                <option value="Bowling Coach">Bowling Coach</option>
                <option value="Fielding Coach">Fielding Coach</option>
                <option value="Fitness Coach">Fitness Coach</option>
                <option value="Mental Conditioning">Mental Conditioning</option>
                <option value="All-round">All-round</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Years of Experience</Label>
              <Input name="experienceYears" type="number" min="0" max="50" defaultValue={profile.yearsOfExp || ""} placeholder="e.g. 8" />
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input name="dateOfBirth" type="date" defaultValue={profile.dob ? new Date(profile.dob).toISOString().split("T")[0] : ""} />
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <select name="gender" defaultValue={user.gender || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input name="city" defaultValue={profile.city || user.city || ""} placeholder="e.g. Mumbai" />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <select name="state" defaultValue={profile.state || user.state || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">Select state</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Bio / About</Label>
            <textarea name="bio" defaultValue={profile.bio || ""} rows={4} placeholder="Tell players and academies about your coaching philosophy and experience..." className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </div>
        </CardContent>
      </Card>

      {/* Certifications */}
      <Card className="border-[#FF6B1A]/30">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#FF6B1A]" /> Certifications & Qualifications
          </CardTitle>
          <CardDescription>Displayed prominently on your public coach profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {certifications.map((cert, i) => (
            <div key={i} className="flex flex-col md:flex-row gap-3 p-4 bg-[#0D1F0F] rounded-xl border border-[#1E3320]">
              <div className="flex-1 space-y-2">
                <Label className="text-xs">Certification Name</Label>
                <Input placeholder="e.g. BCCI Level 2 Coaching Certificate" value={cert.name} onChange={e => updateCertification(i, "name", e.target.value)} />
              </div>
              <div className="flex-1 space-y-2">
                <Label className="text-xs">Issuing Body</Label>
                <Input placeholder="e.g. BCCI / NCA" value={cert.issuingBody} onChange={e => updateCertification(i, "issuingBody", e.target.value)} />
              </div>
              <div className="w-full md:w-28 space-y-2">
                <Label className="text-xs">Year</Label>
                <Input type="number" placeholder="2022" value={cert.year} onChange={e => updateCertification(i, "year", e.target.value)} />
              </div>
              <div className="flex items-end">
                <button type="button" onClick={() => removeCertification(i)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addCertification} className="w-full gap-2 border-dashed">
            <Plus className="w-4 h-4" /> Add Certification
          </Button>
        </CardContent>
      </Card>

      {/* Profile Photo */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Profile Photo</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            value={profileImage}
            onChange={setProfileImage}
            accept="image/*"
            folder="trovr/coach-profiles"
            label="Upload profile photo"
            previewType="image"
            maxSizeMB={5}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="px-8 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90">
          {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving...</> : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}