import Link from "next/link";
import { Zap, X } from "lucide-react";

interface UpgradePromptProps {
  message: string;
  onDismiss?: () => void;
}

export default function UpgradePrompt({ message, onDismiss }: UpgradePromptProps) {
  return (
    <div className="bg-[#FF6B1A]/10 border border-[#FF6B1A]/30 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <div className="p-1.5 bg-[#FF6B1A]/20 rounded-lg shrink-0">
          <Zap className="w-4 h-4 text-[#FF6B1A]" />
        </div>
        <div className="flex-1">
          <p className="text-[#FF6B1A] font-bold text-sm mb-1">Pro feature required</p>
          <p className="text-[#C8D5C9] text-xs leading-relaxed">{message}</p>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold rounded-lg text-sm transition-colors"
          >
            <Zap className="w-3 h-3" /> Upgrade to Pro
          </Link>
        </div>
        {onDismiss && (
          <button onClick={onDismiss} className="p-1 text-[#8B949E] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
