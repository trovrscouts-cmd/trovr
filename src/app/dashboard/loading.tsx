import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="w-full h-[60vh] flex flex-col items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-accent mb-4" />
      <p className="text-muted-foreground animate-pulse text-sm">Loading...</p>
    </div>
  );
}
