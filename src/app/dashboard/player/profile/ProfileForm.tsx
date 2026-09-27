"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/app/actions/profile";
import FileUpload from "@/components/ui/FileUpload";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { MATCH_LEVELS } from "@/lib/matchLevels";

export default function ProfileForm({ user, profile, academies = [], coaches = [] }: { user: any, profile: any, academies?: any[], coaches?: any[] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileImage, setProfileImage] = useState(user.image || "");
  const [coverPhoto, setCoverPhoto] = useState(profile.coverPhoto || "");
  const [selectedCoachIds, setSelectedCoachIds] = useState<string[]>(profile.coachIds || []);
  const [highestMatchLevel, setHighestMatchLevel] = useState(profile.highestMatchLevel || "");
  const [highestLevelProof, setHighestLevelProof] = useState(profile.highestLevelProofUrl || "");
  const LEVELS_REQUIRING_PROOF = ["DISTRICT", "STATE", "NATIONAL", "INTERNATIONAL"];
  const requiresProof = LEVELS_REQUIRING_PROOF.includes(highestMatchLevel);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    data.image = profileImage;
    data.coverPhoto = coverPhoto;
    (data as any).coachIds = selectedCoachIds;

    // Client-side validation before sending
    const validationErrors: string[] = [];
    if (!data.name || (data.name as string).trim() === "") validationErrors.push("Full name is required");

    // Phone validation — Indian format
    const phone = (data.phone as string || "").replace(/\D/g, "");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      setMessage({
        type: "error",
        text: "Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9)."
      });
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!data.city || (data.city as string).trim() === "") validationErrors.push("City is required");
    if (!data.state || (data.state as string).trim() === "") validationErrors.push("State is required");
    if (data.bowlingSpeedKmh && parseInt(data.bowlingSpeedKmh as string) > 165) {
      validationErrors.push("Bowling speed cannot exceed 165 km/h");
    }

    if (validationErrors.length > 0) {
      setMessage({ type: "error", text: "Please fix the following: " + validationErrors.join(", ") });
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const result = await updateProfile(data);
    if (result.success) {
      setMessage({ type: "success", text: "Profile updated successfully! Your changes are now live." });
    } else {
      setMessage({ type: "error", text: result.error || "Failed to update profile. Please check your entries and try again." });
    }

    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl flex items-start gap-3 border ${
          message.type === "success"
            ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
            : "bg-red-500/10 text-red-400 border-red-500/30"
        }`}>
          {message.type === "success" ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" /> : <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />}
          <p className="text-sm leading-relaxed">{message.text}</p>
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
              <Input id="name" name="name" defaultValue={user.name || ""} required />
            </div>

            <div className="space-y-2">
              <Label>Phone Number</Label>
              <div className="flex gap-1">
                <span className="flex items-center px-3 bg-[#0D1F0F] border border-[#1E3320] rounded-lg text-[#8B949E] text-sm flex-shrink-0">
                  +91
                </span>
                <Input
                  name="phone"
                  defaultValue={(user.phone || "").replace(/^(\+91|91)/, "")}
                  placeholder="9876543210"
                  maxLength={10}
                  onChange={e => {
                    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
                  }}
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={profile.dateOfBirth || ""} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" defaultValue={profile.city || ""} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">State / Province</Label>
              <Input id="state" name="state" defaultValue={profile.state || ""} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <select id="gender" name="gender" defaultValue={user.gender || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>My Academy (optional)</Label>
              <select name="academyId" defaultValue={profile.academyId || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">Not affiliated with any academy</option>
                {academies.map((a: any) => (
                  <option key={a.id} value={a.id}>
                    {a.profile?.organization || a.name} — {a.profile?.city}, {a.profile?.state}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">The academy will be notified and must verify your enrollment before the badge appears on your profile.</p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>My Coaches (optional — select one or more)</Label>
              <div className="border border-input rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 bg-background">
                {coaches.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No coaches registered yet.</p>
                ) : (
                  coaches.map((c: any) => (
                    <label key={c.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/30 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCoachIds.includes(c.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCoachIds([...selectedCoachIds, c.id]);
                          } else {
                            setSelectedCoachIds(selectedCoachIds.filter(id => id !== c.id));
                          }
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-foreground">
                        {c.name} — {c.coachProfile?.specialization || "General"} · {c.coachProfile?.state}
                        {c.coachProfile?.isVerified ? " ✓" : ""}
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Cricket Identity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="playerRole">Primary Role</Label>
              <select id="playerRole" name="playerRole" defaultValue={profile.playerRole || "BATSMAN"} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="BATSMAN">Batsman</option>
                <option value="BOWLER">Bowler</option>
                <option value="ALL_ROUNDER">All Rounder</option>
                <option value="WICKET_KEEPER">Wicket Keeper</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="battingStyle">Batting Style</Label>
              <select id="battingStyle" name="battingStyle" defaultValue={profile.battingStyle || "RIGHT_HAND"} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="RIGHT_HAND">Right Hand</option>
                <option value="LEFT_HAND">Left Hand</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bowlingStyle">Bowling Style</Label>
              <select id="bowlingStyle" name="bowlingStyle" defaultValue={profile.bowlingStyle || "NONE"} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="NONE">None</option>
                <option value="RIGHT_ARM_FAST">Right Arm Fast</option>
                <option value="RIGHT_ARM_MEDIUM">Right Arm Medium</option>
                <option value="LEFT_ARM_FAST">Left Arm Fast</option>
                <option value="OFF_SPIN">Off Spin</option>
                <option value="LEG_SPIN">Leg Spin</option>
                <option value="LEFT_ARM_ORTHODOX">Left Arm Orthodox</option>
                <option value="LEFT_ARM_UNORTHODOX">Left Arm Unorthodox</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bowlingSpeedKmh">Avg Bowling Speed (km/h)</Label>
              <Input
                id="bowlingSpeedKmh"
                name="bowlingSpeedKmh"
                type="number"
                min="50"
                max="165"
                defaultValue={profile.bowlingSpeedKmh || ""}
                placeholder="e.g. 130"
                onInput={(e) => {
                  const val = parseInt((e.target as HTMLInputElement).value);
                  if (val > 165) (e.target as HTMLInputElement).value = "165";
                  if (val < 0) (e.target as HTMLInputElement).value = "0";
                }}
              />
              <p className="text-xs text-muted-foreground">Maximum 165 km/h</p>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            <Label htmlFor="bio">Bio / Career Summary</Label>
            <textarea id="bio" name="bio" defaultValue={profile.bio || ""} rows={4} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Tell scouts about your journey, strengths, and goals..."></textarea>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Highest Match Level</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Select the highest level of competitive cricket you have played.
            District level and above require a certificate or proof for verification.
          </p>

          <input type="hidden" name="highestMatchLevel" value={highestMatchLevel} />
          <input type="hidden" name="highestLevelProofUrl" value={highestLevelProof} />

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {MATCH_LEVELS.map(level => (
              <button
                key={level.value}
                type="button"
                onClick={() => {
                  setHighestMatchLevel(level.value);
                  if (!LEVELS_REQUIRING_PROOF.includes(level.value)) {
                    setHighestLevelProof("");
                  }
                }}
                className={`p-3 rounded-xl border-2 text-sm font-medium text-left transition-all ${
                  highestMatchLevel === level.value
                    ? "border-[#FF6B1A] bg-[#FF6B1A]/10 text-white"
                    : "border-[#1E3320] bg-[#0D1F0F] text-[#8B949E] hover:border-[#FF6B1A]/40"
                }`}
              >
                {level.label}
                {LEVELS_REQUIRING_PROOF.includes(level.value) && (
                  <span className="block text-[10px] mt-0.5 text-[#FF6B1A]">Proof required</span>
                )}
              </button>
            ))}
          </div>

          {requiresProof && (
            <div className="space-y-2 mt-4 p-4 bg-[#0D1F0F] rounded-xl border border-[#FF6B1A]/20">
              <Label>Upload Certificate / Proof *</Label>
              <p className="text-xs text-[#8B949E]">
                Upload your selection letter, certificate, or any official document proving you played at {highestMatchLevel.toLowerCase()} level.
                Admin will verify this and add a badge to your profile.
              </p>
              <FileUpload
                value={highestLevelProof}
                onChange={setHighestLevelProof}
                accept="image/*,application/pdf"
                folder="trovr/level-proofs"
                label="Upload certificate or proof document"
                previewType="image"
                maxSizeMB={10}
              />
              {profile.highestLevelVerified ? (
                <div className="flex items-center gap-2 text-[#22C55E] text-sm mt-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified by Trovr admin
                </div>
              ) : profile.highestLevelProofUrl ? (
                <p className="text-[#F5C842] text-xs mt-2">⏳ Proof uploaded — pending admin verification</p>
              ) : null}
            </div>
          )}

          {!requiresProof && highestMatchLevel && (
            <div className="p-3 bg-[#0D1F0F] rounded-xl border border-[#1E3320]">
              <p className="text-[#8B949E] text-xs">
                {highestMatchLevel === "CLUB" || !highestMatchLevel
                  ? "Club level and below don't require any verification."
                  : "This level doesn't require proof — it will be shown directly on your profile."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Profile Photos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Hidden inputs to pass values to form */}
          <input type="hidden" name="image" value={profileImage} />
          <input type="hidden" name="coverPhoto" value={coverPhoto} />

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

          <div className="space-y-2">
            <Label>Cover Photo</Label>
            <FileUpload
              value={coverPhoto}
              onChange={setCoverPhoto}
              accept="image/*"
              folder="trovr/covers"
              label="Upload cover photo"
              previewType="image"
              maxSizeMB={10}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto px-8 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90">
          {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}