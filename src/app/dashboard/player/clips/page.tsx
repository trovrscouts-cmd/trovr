import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Video } from "lucide-react";
import ClipForm from "./ClipForm";
import { getEmbedUrl } from "@/lib/utils/youtube";
import { Card, CardContent } from "@/components/ui/card";
import BackButton from "@/components/ui/BackButton";

export default async function ClipsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const clips = await prisma.performanceClip.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">My Clips</h1>
        <p className="text-muted-foreground">Showcase your best moments on the field.</p>
      </div>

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
