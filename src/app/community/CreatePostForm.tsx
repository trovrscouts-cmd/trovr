"use client";
import { useState, useRef } from "react";
import { Image as ImageIcon, Video, X, Hash, Send, Loader2 } from "lucide-react";
import { createPost } from "@/app/actions/community";

export default function CreatePostForm({ userName, userImage }: { userName: string; userImage?: string }) {
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File, type: "image" | "video") => {
    setMediaFile(file);
    setMediaType(type);
    const url = URL.createObjectURL(file);
    setMediaPreview(url);
  };

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "trovr/community");
    formData.append("resourceType", mediaType === "video" ? "video" : "image");

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !mediaFile) return;
    
    setIsSubmitting(true);
    let imageUrl: string | undefined;
    let videoUrl: string | undefined;
    
    if (mediaFile) {
      setIsUploading(true);
      const url = await uploadToCloudinary(mediaFile);
      setIsUploading(false);
      if (mediaType === "image") imageUrl = url;
      else videoUrl = url;
    }
    
    await createPost(content, undefined, "TEXT", imageUrl, videoUrl);
    setContent("");
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
    setIsSubmitting(false);
  };

  const charCount = content.length;
  const maxChars = 500;

  return (
    <div className="bg-[#152018] border border-[#1E3320] rounded-2xl p-4">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-[#1A5C38] flex items-center justify-center text-white font-bold flex-shrink-0 overflow-hidden">
          {userImage ? <img src={userImage} className="w-full h-full object-cover" /> : userName?.charAt(0)}
        </div>
        
        <div className="flex-1">
          <textarea
            placeholder="What's your cricket story today? 🏏"
            value={content}
            onChange={e => setContent(e.target.value)}
            maxLength={maxChars}
            rows={3}
            className="w-full bg-transparent text-white placeholder:text-[#8B949E] resize-none focus:outline-none text-[15px] leading-relaxed"
          />
          
          {/* Media Preview */}
          {mediaPreview && (
            <div className="relative mt-2 rounded-xl overflow-hidden border border-[#1E3320]">
              <button
                onClick={() => { setMediaFile(null); setMediaPreview(null); setMediaType(null); }}
                className="absolute top-2 right-2 z-10 bg-black/60 rounded-full p-1 hover:bg-black/80"
              >
                <X className="w-4 h-4 text-white" />
              </button>
              {mediaType === "image" ? (
                <img src={mediaPreview} alt="Preview" className="w-full max-h-80 object-cover" />
              ) : (
                <video src={mediaPreview} controls className="w-full max-h-80" />
              )}
            </div>
          )}
          
          {/* Toolbar */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#1E3320]">
            <div className="flex items-center gap-1">
              <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0], "image")} />
              <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0], "video")} />
              
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="p-2 rounded-full hover:bg-[#1A5C38]/30 text-[#8B949E] hover:text-[#22C55E] transition-colors"
                title="Add photo"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="p-2 rounded-full hover:bg-[#1A5C38]/30 text-[#8B949E] hover:text-[#FF6B1A] transition-colors"
                title="Add video"
              >
                <Video className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setContent(c => c + "#")}
                className="p-2 rounded-full hover:bg-[#1A5C38]/30 text-[#8B949E] hover:text-[#F5C842] transition-colors"
                title="Add hashtag"
              >
                <Hash className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <span className={`text-xs font-mono ${charCount > maxChars * 0.9 ? "text-[#FF6B1A]" : "text-[#8B949E]"}`}>
                {maxChars - charCount}
              </span>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || (!content.trim() && !mediaFile)}
                className="flex items-center gap-2 px-4 py-2 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-40 text-white font-bold rounded-full text-sm transition-all active:scale-95"
              >
                {isSubmitting ? (
                  isUploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : <><Loader2 className="w-4 h-4 animate-spin" /> Posting...</>
                ) : (
                  <><Send className="w-4 h-4" /> Post</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
