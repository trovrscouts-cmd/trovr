"use client";

import { useState } from "react";
import { X, ExternalLink, ZoomIn } from "lucide-react";

export default function IdProofModal({
  url,
  label = "View ID Proof"
}: {
  url: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  if (!url) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 text-[#FF6B1A] text-xs font-medium rounded-lg hover:bg-[#FF6B1A]/20 transition-colors"
      >
        <ZoomIn className="w-3.5 h-3.5" /> {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative bg-[#152018] border border-[#1E3320] rounded-2xl overflow-hidden max-w-2xl w-full max-h-[85vh]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-[#1E3320]">
              <p className="text-white font-medium text-sm">
                Verification Document
              </p>

              <div className="flex items-center gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 text-[#8B949E] hover:text-white transition-colors"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 text-[#8B949E] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-auto max-h-[70vh] p-2">
              <img
                src={url}
                alt="Verification document"
                className="w-full rounded-lg object-contain"
                onError={e => {
                  // If image fails, show link instead
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}