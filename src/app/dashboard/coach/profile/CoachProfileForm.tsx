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

export default function CoachProfileForm({ user, profile }: { user: any, profile: any }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileImage, setProfileImage] = useState(user.image || "");
  const [coverPhoto, setCoverPhoto] = useState(profile.coverPhoto || "");
  const [idProof, setIdProof] = useState(profile.idProof || "");

  const initialCerts: Certification[] = profile.certifications ? JSON.parse(profile.certifications) : [];
  const [certifications, setCertifications] = useState<Certification[]>(
    initialCerts.length > 0 ? initialCerts : [{ name: "", issuingBody: "", year: "" }]
  );

  const addCertification = () => {
    setCertifications([...certifications, { name: "", issuingBody: "", year: "" }]);
  };

  const removeCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const updateCertification = (index: number, field: keyof Certification, value: string) => {
    const updated = [...certifications];
    updated[index][field] = value;
    setCertifications(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    data.image = profileImage;
    data.coverPhoto = coverPhoto;
    data.idProofUrl = idProof;

    // Filter out empty certifications and stringify
    const validCerts = certifications.filter(c => c.name.trim() !== "");
    (data as any).certifications = JSON.stringify(validCerts);

    if (!data.name) {
      setMessage({ type: "error", text: "Full name is required." });
      setIsSubmitting(false);
      return;
    }

    const result = await updateCoachProfile(data);

    if (result.success) {
      setMessage({ type: "success", text: "Coach profile updated successfully!" });
    } else {
      setMessage({ type: "error", text: result.error || "Failed to update profile." });
    }
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div className={`p-4 rounded-lg flex items-start gap-2 ${message.type === "success" ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
          {message.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <p className="text-sm">{message.text}</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" name="name" defaultValue={user.name} required className="bg-[#0D1F0F] border-[#1E3320]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="specialization">Specialization</Label>
              <select id="specialization" name="specialization" defaultValue={profile.specialization || ""} className="flex h-10 w-full rounded-md border border-[#1E3320] bg-[#0D1F0F] px-3 py-2 text-sm text-white">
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
              <Label htmlFor="experienceYears">Years of Experience</Label>
              <Input id="experienceYears" name="experienceYears" type="number" defaultValue={profile.yearsOfExp} className="bg-[#0D1F0F] border-[#1E3320]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" defaultValue={profile.city} className="bg-[#0D1F0F] border-[#1E3320]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" name="state" defaultValue={profile.state} className="bg-[#0D1F0F] border-[#1E3320]" />
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <Label htmlFor="bio">Bio / About</Label>
            <textarea id="bio" name="bio" defaultValue={profile.bio} rows={4} className="flex w-full rounded-md border border-[#1E3320] bg-[#0D1F0F] px-3 py-2 text-sm text-white" />
          </div>
        </CardContent>
      </Card>

      {/* NEW: Certifications & Qualifications tab */}
      <Card className="border-[#FF6B1A]/30">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#FF6B1A]" /> Certifications & Qualifications
          </CardTitle>
          <CardDescription>These will be displayed prominently on your public coach profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {certifications.map((cert, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-3 p-4 bg-[#0D1F0F] rounded-xl border border-[#1E3320]">
              <div className="flex-1 space-y-2">
                <Label className="text-xs">Certification Name</Label>
                <Input
                  placeholder="e.g. BCCI Level 2 Coaching Certificate"
                  value={cert.name}
                  onChange={e => updateCertification(index, "name", e.target.value)}
                  className="bg-[#152018] border-[#1E3320]"
                />
              </div>
              <div className="flex-1 space-y-2">
                <Label className="text-xs">Issuing Body</Label>
                <Input
                  placeholder="e.g. BCCI / NCA"
                  value={cert.issuingBody}
                  onChange={e => updateCertification(index, "issuingBody", e.target.value)}
                  className="bg-[#152018] border-[#1E3320]"
                />
              </div>
              <div className="w-full md:w-32 space-y-2">
                <Label className="text-xs">Year</Label>
                <Input
                  type="number"
                  placeholder="2022"
                  value={cert.year}
                  onChange={e => updateCertification(index, "year", e.target.value)}
                  className="bg-[#152018] border-[#1E3320]"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeCertification(index)}
                  className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors h-10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addCertification} className="w-full gap-2 border-dashed border-[#1E3320]">
            <Plus className="w-4 h-4" /> Add Certification
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Media & Verification</CardTitle>
          <CardDescription>Upload photos and ID proof for the "Verified Coach" badge.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Profile Photo</Label>
            <FileUpload value={profileImage} onChange={setProfileImage} accept="image/*" folder="trovr/coach-profiles" label="Upload profile photo" previewType="image" maxSizeMB={5} />
          </div>
          <div className="space-y-2">
            <Label>Cover Photo</Label>
            <FileUpload value={coverPhoto} onChange={setCoverPhoto} accept="image/*" folder="trovr/coach-covers" label="Upload cover photo" previewType="image" maxSizeMB={10} />
          </div>
          <div className="space-y-2">
            <Label>ID Proof / Certificate Scan (for verification)</Label>
            <FileUpload value={idProof} onChange={setIdProof} accept="image/*" folder="trovr/coach-id-proofs" label="Upload ID or certificate photo" previewType="image" maxSizeMB={10} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto px-8 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold">
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {isSubmitting ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}
