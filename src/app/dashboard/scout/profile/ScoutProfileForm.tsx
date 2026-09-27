"use client";

import { useState } from "react";
import { updateProfile } from "@/app/actions/profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import FileUpload from "@/components/ui/FileUpload";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand",
  "Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan",
  "Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal"
];

export default function ScoutProfileForm({ user, profile }: any) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileImage, setProfileImage] = useState(user?.image || "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    data.image = profileImage;

    // Phone validation
    const phone = (data.phone as string || "").replace(/\D/g, "");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      setMessage({ type: "error", text: "Please enter a valid 10-digit Indian mobile number." });
      setIsSubmitting(false);
      return;
    }

    const result = await updateProfile(data);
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
        <div className={`p-4 rounded-xl flex items-start gap-2 text-sm ${
          message.type === "success"
            ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20"
            : "bg-red-500/10 text-red-400 border border-red-500/20"
        }`}>
          {message.type === "success"
            ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
          <p>{message.text}</p>
        </div>
      )}

      {/* Verified badge */}
      {profile?.isVerified && (
        <div className="flex items-center gap-2 px-4 py-3 bg-[#22C55E]/10 border border-[#22C55E]/30 rounded-xl">
          <ShieldCheck className="w-5 h-5 text-[#22C55E]" />
          <p className="text-[#22C55E] font-medium text-sm">Verified Recruiter — your badge is active on your profile</p>
        </div>
      )}

      {/* Personal Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input name="name" defaultValue={user?.name || ""} required />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <div className="flex gap-1">
                <span className="flex items-center px-3 bg-[#0D1F0F] border border-[#1E3320] rounded-lg text-[#8B949E] text-sm">+91</span>
                <Input
                  name="phone"
                  defaultValue={(user?.phone || "").replace(/^91/, "")}
                  placeholder="9876543210"
                  maxLength={10}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input
                name="dateOfBirth"
                type="date"
                defaultValue={profile?.dob ? new Date(profile.dob).toISOString().split("T")[0] : ""}
              />
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <select
                name="gender"
                defaultValue={user?.gender || ""}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Professional Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Organization / Club</Label>
              <Input
                name="organization"
                defaultValue={profile?.organization || user?.organization || ""}
                placeholder="e.g. Mumbai Indians Scouting"
              />
            </div>
            <div className="space-y-2">
              <Label>Years of Experience</Label>
              <Input
                name="yearsOfExp"
                type="number"
                min="0"
                max="50"
                defaultValue={profile?.yearsOfExp || user?.yearsOfExperience || ""}
                placeholder="e.g. 8"
              />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input
                name="city"
                defaultValue={profile?.city || user?.city || ""}
                placeholder="e.g. Mumbai"
              />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <select
                name="state"
                defaultValue={profile?.state || user?.state || ""}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Bio</Label>
            <textarea
              name="bio"
              defaultValue={profile?.bio || ""}
              rows={3}
              placeholder="Tell players a bit about your scouting background and what you look for in talent..."
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Profile Photo only — no cover photo, no ID proof */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Profile Photo</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            value={profileImage}
            onChange={setProfileImage}
            accept="image/*"
            folder="trovr/scout-profiles"
            label="Upload profile photo"
            previewType="image"
            maxSizeMB={5}
          />
        </CardContent>
      </Card>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold h-12"
      >
        {isSubmitting
          ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</>
          : "Save Profile"
        }
      </Button>
    </form>
  );
}