"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createTrialAnnouncement } from "@/app/actions/trials";
import { Loader2 } from "lucide-react";

export default function TrialForm({
  isAtLimit = false,
  limitMessage = ""
}: {
  isAtLimit?: boolean;
  limitMessage?: string;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{type: "error"|"success", text: string} | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    const result = await createTrialAnnouncement(data);
    
    if (result.success) {
      setMessage({ type: "success", text: "Trial posted successfully!" });
      (e.target as HTMLFormElement).reset();
    } else {
      setMessage({ type: "error", text: result.error || "Failed to post trial." });
    }
    
    setIsSubmitting(false);
  };

  if (isAtLimit) {
    return (
      <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-2xl p-8 text-center">
        <div className="w-12 h-12 bg-[#FF6B1A]/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Loader2 className="w-6 h-6 text-[#FF6B1A]" />
        </div>
        <p className="text-white font-bold mb-1">Trial post limit reached</p>
        <p className="text-[#8B949E] text-sm mb-4">{limitMessage}</p>
        
        <a
          href="/pricing"
          className="px-6 py-2.5 bg-[#FF6B1A] text-white font-bold rounded-xl hover:bg-[#FF6B1A]/90 inline-block text-sm"
        >
          Upgrade to Pro →
        </a>
      </div>
    );
  }

  return (
    
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="text-white">Post a New Trial</CardTitle>
      </CardHeader>
      <CardContent>
        {message && (
          <div className={`p-3 mb-4 rounded-md text-sm ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
            {message.text}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Trial Name</Label>
            <Input name="title" required placeholder="e.g. Under-19 Winter Camp Selection" />
          </div>
          
          <div className="space-y-2">
            <Label>Description</Label>
            <textarea 
              name="description"
              required
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Provide details about what you are looking for..."
            />
          </div>

          <div className="space-y-2">
            <Label>Trial Date</Label>
            <Input name="date" type="date" required />
          </div>

          <div className="space-y-2">
            <Label>Location</Label>
            <Input name="location" required placeholder="e.g. Wankhede Stadium Nets, Mumbai" />
          </div>

          <div className="space-y-2">
            <Label>Eligibility</Label>
            <Input name="eligibility" required placeholder="e.g. Boys born after Jan 1, 2005" />
          </div>

          <div className="space-y-2">
            <Label>Application Deadline</Label>
            <Input name="deadline" type="date" required />
          </div>

          <div className="space-y-2 pt-2 border-t border-border">
            <Label>External Link (Optional)</Label>
            <Input name="applyLink" type="url" placeholder="https://..." />
            <p className="text-xs text-muted-foreground">Leave blank to collect applications directly on Trovr.</p>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold mt-4">
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {isSubmitting ? "Posting..." : "Publish Trial"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}