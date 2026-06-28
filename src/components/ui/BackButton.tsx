"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ label = "Back", href }: { label?: string; href?: string }) {
  const router = useRouter();
  
  return (
    <button
      onClick={() => href ? router.push(href) : router.back()}
      className="flex items-center gap-2 text-[#8B949E] hover:text-white transition-colors text-sm mb-6 group"
    >
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
      {label}
    </button>
  );
}
