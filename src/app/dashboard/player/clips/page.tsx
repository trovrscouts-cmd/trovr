import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Video , Zap} from "lucide-react";
import ClipForm from "./ClipForm";
import { getEmbedUrl } from "@/lib/utils/youtube";
import { Card, CardContent } from "@/components/ui/card";
import BackButton from "@/components/ui/BackButton";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";
import Link from "next/link";

export default async function ClipsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const clips = await prisma.performanceClip.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });

  const sub = await getUserSubscription(session.user.id);
  const clipCount = clips.length;
  const isAtClipLimit = sub.isFree && clipCount >= FREE_LIMITS.player.maxClips;

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">My Clips</h1>
        <p className="text-muted-foreground">Showcase your best moments on the field.</p>
      </div>

      {sub.isFree && (
  <div className={`rounded-xl p-3 flex items-center justify-between border mb-4 ${
    isAtClipLimit
      ? "bg-red-500/10 border-red-500/30"
      : "bg-[#152018] border-[#1E3320]"
  }`}>
    <div>
      <p className={`text-sm font-bold ${isAtClipLimit ? "text-red-400" : "text-white"}`}>
        {isAtClipLimit ? "Clip limit reached" : `${clipCount} / ${FREE_LIMITS.player.maxClips} clips used`}
      </p>
      <p className="text-xs text-[#8B949E] mt-0.5">
        {isAtClipLimit ? "Upgrade to Pro to upload unlimited clips" : `${FREE_LIMITS.player.maxClips - clipCount} remaining on free plan`}
      </p>
    </div>
    {isAtClipLimit && (
      <Link href="/pricing" className="px-3 py-1.5 bg-[#FF6B1A] text-white text-xs font-bold rounded-lg hover:bg-[#FF6B1A]/90">
        Upgrade →
      </Link>
    )}
  </div>
)}

{/* Hide ClipForm when at limit */}
{!isAtClipLimit && <ClipForm />}
{isAtClipLimit && (
  <div className="bg-[#152018] border border-dashed border-[#1E3320] rounded-2xl p-8 text-center">
    <Zap className="w-8 h-8 text-[#FF6B1A] mx-auto mb-3" />
    <p className="text-white font-bold mb-1">Clip limit reached</p>
    <p className="text-[#8B949E] text-sm mb-4">You've used all 5 free clips. Upgrade to Pro for unlimited clips.</p>
    <Link href="/pricing" className="px-6 py-2.5 bg-[#FF6B1A] text-white font-bold rounded-xl hover:bg-[#FF6B1A]/90 inline-block">
      Upgrade to Pro →
    </Link>
  </div>
)}
      <ClipForm />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clips.length > 0 ? (
          clips.map((clip) => (
            <Card key={clip.id} className="overflow-hidden">
              <div className="aspect-video bg-muted relative group">
                <iframe 
                  src={getEmbedUrl(clip.url)}
                  className="w-full h-full border-0"
                  allowFullScreen
                />
              </div>
              <CardContent className="p-4">
                <h3 className="font-bold text-lg text-white mb-1">{clip.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{clip.description}</p>
                <div className="flex flex-wrap gap-2">
                  {clip.tags?.split(",").map(tag => (
                    <span key={tag} className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-md">
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-dashed bg-muted/20 md:col-span-2">
            <CardContent className="p-8 text-center flex flex-col items-center justify-center text-muted-foreground">
              <Video className="w-8 h-8 mb-4 opacity-50" />
              <p>Your uploaded clips will appear here.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
