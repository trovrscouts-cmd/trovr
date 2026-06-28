"use client";
import { useState } from "react";
import { updateProfile } from "@/app/actions/profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck, ShieldAlert } from "lucide-react";
import FileUpload from "@/components/ui/FileUpload";

export default function ScoutProfileForm({ user, profile }: any) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileImage, setProfileImage] = useState(user?.image || "");
  const [idProof, setIdProof] = useState(profile?.idProof || "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    data.image = profileImage;
    data.idProof = idProof;
    const result = await updateProfile(data);
    setMessage(result.success ? { type: "success", text: "Profile updated!" } : { type: "error", text: result.error || "Failed" });
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl text-sm ${message.type === "success" ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
          {message.text}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white">Account Status</CardTitle>
            {profile?.verificationStatus === "APPROVED" ? (
              <span className="flex items-center gap-1.5 text-sm text-[#22C55E] bg-[#22C55E]/10 px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4" /> Verified Recruiter
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-sm text-[#FF6B1A] bg-[#FF6B1A]/10 px-3 py-1 rounded-full">
                <ShieldAlert className="w-4 h-4" /> Pending Verification
              </span>
            )}
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-white">Personal Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input name="name" defaultValue={user?.name || ""} required />
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <select name="gender" defaultValue={user?.gender || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input name="phone" defaultValue={user?.phone || ""} placeholder="+91 98765 43210" />
            </div>
            <div className="space-y-2">
              <Label>Profile Photo</Label>
              <FileUpload
                value={profileImage}
                onChange={setProfileImage}
                accept="image/*"
                folder="trovr/profiles"
                label="Upload profile photo"
                previewType="image"
                maxSizeMB={5}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-white">Professional Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Organization / Club</Label>
              <Input name="organization" defaultValue={profile?.organization || ""} placeholder="e.g. Mumbai Indians Scouting" required />
            </div>
            <div className="space-y-2">
              <Label>Years of Experience</Label>
              <Input name="yearsOfExp" type="number" defaultValue={profile?.yearsOfExp || ""} placeholder="e.g. 8" />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input name="state" defaultValue={profile?.state || ""} placeholder="Maharashtra" />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input name="city" defaultValue={profile?.city || ""} placeholder="Mumbai" />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>ID Proof (for verification)</Label>
            <FileUpload
              value={idProof}
              onChange={setIdProof}
              accept="image/*,application/pdf"
              resourceType="raw"
              folder="trovr/idproofs"
              label="Upload ID Proof (PDF or Image)"
              previewType="file"
              maxSizeMB={20}
            />
            <p className="text-xs text-[#8B949E]">Upload a government ID or press credential to get verified. Admin will review within 24 hours.</p>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isSubmitting} className="w-full bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold h-12">
        {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : "Save Profile"}
      </Button>
    </form>
  );
}
