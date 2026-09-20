import { ShieldCheck } from "lucide-react";

export default function VerifiedMatchBadge({
  verified,
  size = "sm"
}: {
  verified: boolean;
  size?: "xs" | "sm" | "md";
}) {
  if (!verified) {
    return (
      <span className="inline-flex items-center gap-1 text-[#8B949E]" style={{ fontSize: size === "xs" ? "10px" : size === "sm" ? "11px" : "13px" }}>
        <span className="w-1.5 h-1.5 rounded-full bg-[#8B949E]/50 inline-block" />
        Unverified
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 text-[#22C55E] font-bold"
      style={{ fontSize: size === "xs" ? "10px" : size === "sm" ? "11px" : "13px" }}
    >
      <ShieldCheck className={size === "xs" ? "w-2.5 h-2.5" : size === "sm" ? "w-3 h-3" : "w-4 h-4"} />
      Trovr Verified
    </span>
  );
}