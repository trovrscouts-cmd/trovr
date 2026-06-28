"use client";
import { useState, useRef, useCallback } from "react";
import { Upload, X, Loader2, Image as ImageIcon, FileText, Video } from "lucide-react";

interface FileUploadProps {
  value?: string;
  onChange: (url: string) => void;
  accept?: string;
  resourceType?: "image" | "video" | "raw";
  folder?: string;
  label?: string;
  className?: string;
  previewType?: "image" | "video" | "file";
  maxSizeMB?: number;
}

export default function FileUpload({
  value,
  onChange,
  accept = "image/*",
  resourceType = "image",
  folder = "trovr/uploads",
  label = "Upload file",
  className = "",
  previewType = "image",
  maxSizeMB = 10,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File must be under ${maxSizeMB}MB`);
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append("resourceType", resourceType);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      onChange(data.url);
    } catch (e: any) {
      setError("Upload failed: " + e.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Preview */}
      {value && (
        <div className="relative group">
          {previewType === "image" && (
            <div className="relative w-full h-40 rounded-xl overflow-hidden border border-[#1E3320]">
              <img src={value} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChange("")}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
          {previewType === "video" && (
            <div className="relative w-full rounded-xl overflow-hidden border border-[#1E3320]">
              <video src={value} controls className="w-full max-h-48" />
              <button
                type="button"
                onClick={() => onChange("")}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black rounded-full p-1.5"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
          {previewType === "file" && (
            <div className="flex items-center gap-3 p-3 bg-[#152018] border border-[#1E3320] rounded-xl">
              <FileText className="w-8 h-8 text-[#FF6B1A]" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">File uploaded</p>
                <a href={value} target="_blank" rel="noopener noreferrer" className="text-xs text-[#FF6B1A] hover:underline">
                  View file →
                </a>
              </div>
              <button type="button" onClick={() => onChange("")} className="p-1.5 hover:bg-white/10 rounded-lg">
                <X className="w-4 h-4 text-[#8B949E]" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Upload zone */}
      {!value && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          className={`relative w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all ${
            isDragging
              ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
              : "border-[#1E3320] hover:border-[#FF6B1A]/50 hover:bg-[#152018]/50"
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-8 h-8 text-[#FF6B1A] animate-spin" />
              <p className="text-[#8B949E] text-sm">Uploading...</p>
            </>
          ) : (
            <>
              {resourceType === "image" && <ImageIcon className="w-8 h-8 text-[#8B949E]" />}
              {resourceType === "video" && <Video className="w-8 h-8 text-[#8B949E]" />}
              {resourceType === "raw" && <FileText className="w-8 h-8 text-[#8B949E]" />}
              <div className="text-center">
                <p className="text-white text-sm font-medium">{label}</p>
                <p className="text-[#8B949E] text-xs mt-1">
                  Drag & drop or click to browse • Max {maxSizeMB}MB
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Replace button when value exists */}
      {value && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="text-xs text-[#8B949E] hover:text-[#FF6B1A] transition-colors flex items-center gap-1"
        >
          {isUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
          {isUploading ? "Uploading..." : "Change file"}
        </button>
      )}

      {error && <p className="text-red-400 text-xs">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
