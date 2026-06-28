"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateAcademyProfile } from "@/app/actions/academy";
import { Loader2, ShieldCheck, ShieldAlert } from "lucide-react";
import FileUpload from "@/components/ui/FileUpload";

export default function AcademyProfileForm({ initialData }: { initialData: any }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{type: "error"|"success", text: string} | null>(null);
  const [coverPhoto, setCoverPhoto] = useState(initialData.coverPhoto || "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    data.coverPhoto = coverPhoto;

    const result = await updateAcademyProfile(data);
    
    if (result.success) {
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } else {
      setMessage({ type: "error", text: result.error || "Failed to update profile." });
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-white">Organization Details</CardTitle>
              <CardDescription>Update your academy's public information.</CardDescription>
            </div>
            {initialData.verificationStatus === "APPROVED" ? (
              <div className="flex items-center gap-1 text-sm text-success bg-success/10 px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4" /> Verified
              </div>
            ) : (
              <div className="flex items-center gap-1 text-sm text-accent bg-accent/10 px-3 py-1 rounded-full">
                <ShieldAlert className="w-4 h-4" /> Pending Verification
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {message && (
            <div className={`p-3 mb-6 rounded-md text-sm ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
              {message.text}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Organization Name</Label>
                <Input name="organization" defaultValue={initialData.organization || ""} required placeholder="e.g. National Cricket Academy" />
              </div>

              <div className="space-y-2">
                <Label>Established Year</Label>
                <Input name="establishedYear" type="number" defaultValue={initialData.establishedYear || ""} placeholder="e.g. 1995" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Facilities Available</Label>
              <textarea 
                name="facilities"
                defaultValue={initialData.facilities || ""}
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. 5 Turf Wickets, Bowling Machines, Gym, Swimming Pool"
              />
            </div>

            <div className="space-y-2">
              <Label>BCCI Affiliated</Label>
              <select 
                name="bcciAffiliated"
                defaultValue={initialData.bcciAffiliated ? "true" : "false"}
                className="flex w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Cover Photo</Label>
              <FileUpload
                value={coverPhoto}
                onChange={setCoverPhoto}
                accept="image/*"
                folder="trovr/covers"
                label="Upload academy cover photo"
                previewType="image"
                maxSizeMB={10}
              />
              <p className="text-xs text-muted-foreground">Provide an image to display on your public academy page.</p>
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-white">Coaching Staff</CardTitle>
          <CardDescription>Invite coaches to your academy. They must have a registered Coach account on Trovr.</CardDescription>
        </CardHeader>
        <CardContent>
          <form 
            className="flex flex-col md:flex-row gap-4 items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const email = formData.get("coachEmail") as string;
              if (!email) return;
              
              const res = await fetch("/api/academy/add-coach", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ coachEmail: email })
              });
              
              const data = await res.json();
              if (data.success) {
                alert("Coach invited successfully!");
                (e.target as HTMLFormElement).reset();
              } else {
                alert(data.error || "Failed to invite coach.");
              }
            }}
          >
            <div className="space-y-2 flex-1">
              <Label>Coach Email Address</Label>
              <Input name="coachEmail" type="email" required placeholder="coach@example.com" />
            </div>
            <Button type="submit" variant="secondary" className="w-full md:w-auto whitespace-nowrap">
              Add Coach
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
