"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addPlayerClip } from "@/app/actions/player";
import { Video, Upload, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

const MAX_DURATION_SECONDS = 30;

export default function ClipForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");

  const handleFileSelect = (file: File) => {
    setMessage(null);
    const url = URL.createObjectURL(file);

    // Check duration before accepting the file
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      const duration = video.duration;

      if (duration > MAX_DURATION_SECONDS) {
        setMessage({
          type: "error",
          text: `This video is ${Math.round(duration)} seconds long. Clips must be ${MAX_DURATION_SECONDS} seconds or shorter. Please trim your video and try again.`
        });
        return;
      }

      setVideoDuration(duration);
      setVideoFile(file);
      setVideoPreview(url);
    };
    video.onerror = () => {
      setMessage({ type: "error", text: "Could not read video file. Please try a different file." });
    };
    video.src = url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!videoFile) {
      setMessage({ type: "error", text: "Please select a video file to upload." });
      return;
    }
    if (!title.trim()) {
      setMessage({ type: "error", text: "Please add a title for your clip." });
      return;
    }
    if (!tags.trim()) {
      setMessage({ type: "error", text: "Please add at least one tag." });
      return;
    }

    setIsSubmitting(true);
    setIsUploading(true);

    try {
      // Step 1: Upload to Cloudinary directly from browser
      const sigRes = await fetch("/api/upload/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "trovr/clips" })
      });
      const sigData = await sigRes.json();
      
      if (!sigRes.ok) {
        setMessage({ type: "error", text: sigData.error || "Failed to get upload signature." });
        setIsSubmitting(false);
        setIsUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append("file", videoFile);
      formData.append("api_key", sigData.apiKey);
      formData.append("timestamp", sigData.timestamp);
      formData.append("signature", sigData.signature);
      formData.append("folder", "trovr/clips");
      
      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sigData.cloudName}/video/upload`, {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) {
        setMessage({ type: "error", text: uploadData.error?.message || "Failed to upload video." });
        setIsSubmitting(false);
        setIsUploading(false);
        return;
      }

      setIsUploading(false);

      const result = await addPlayerClip({
        url: uploadData.secure_url,
        title,
        description,
        tags,
        durationSeconds: Math.round(videoDuration || 0),
      });

      if (result?.upgradeRequired) {
        setMessage({
          type: "error",
          text: result.error + " Visit /pricing to upgrade."
        });
      } else if (result?.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: "Clip uploaded successfully!" });
        setTitle("");
        setDescription("");
        setTags("");
        setVideoFile(null);
        setVideoPreview(null);
        setVideoDuration(null);
        router.refresh();
      }
    } catch (e: any) {
      setMessage({ type: "error", text: "Upload failed: " + e.message });
    }

    setIsSubmitting(false);
    setIsUploading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white"><Video className="w-5 h-5" /> Upload New Clip</CardTitle>
        <CardDescription>Upload a short video (max {MAX_DURATION_SECONDS} seconds) of your performance.</CardDescription>
      </CardHeader>
      <CardContent>
        {message && (
          <div className={`p-3 mb-4 rounded-lg flex items-start gap-2 text-sm ${
            message.type === "success" ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30" : "bg-red-500/10 text-red-400 border border-red-500/30"
          }`}>
            {message.type === "success" ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
            <p>{message.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Video upload zone */}
          <div className="space-y-2">
            <Label>Video File (max 30 seconds)</Label>
            {!videoPreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-40 border-2 border-dashed border-[#1E3320] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#FF6B1A]/50 hover:bg-[#FF6B1A]/5 transition-all"
              >
                <Upload className="w-8 h-8 text-[#8B949E] mb-2" />
                <p className="text-white font-medium text-sm">Click to select video</p>
                <p className="text-xs text-[#8B949E] mt-1">MP4, MOV — max 30 seconds, max 100MB</p>
              </div>
            ) : (
              <div className="relative">
                <video src={videoPreview} controls className="w-full max-h-64 rounded-xl border border-[#1E3320]" />
                <button
                  type="button"
                  onClick={() => { setVideoFile(null); setVideoPreview(null); setVideoDuration(null); }}
                  className="absolute top-2 right-2 bg-black/70 hover:bg-black rounded-full p-2"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                {videoDuration && (
                  <p className="text-xs text-[#22C55E] mt-2">✓ Duration: {videoDuration.toFixed(1)}s — within limit</p>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
          </div>

          <div className="space-y-2">
            <Label>Title</Label>
            <Input required placeholder="e.g. 5 Wicket Haul vs Mumbai U19" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <textarea
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              rows={3}
              placeholder="Tell scouts what to look for in this clip..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Tags (comma separated)</Label>
            <Input required placeholder="e.g. pace, yorkers, death-overs" value={tags} onChange={e => setTags(e.target.value)} />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold">
            {isUploading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Uploading video...</> :
             isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</> :
             "Upload Clip"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
