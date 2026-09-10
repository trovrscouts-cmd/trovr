import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import AiReportsClient from "./AiReportsClient";

export default async function AIReportsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      stats: { orderBy: { date: "desc" }, take: 15 }
    }
  });

  if (!user) redirect("/auth/signin");

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold text-white">AI Performance Analyst</h1>
                <p className="text-muted-foreground mt-1">Powered by Trovr AI — analysis based on your logged matches.</p>
      </div>
      <AiReportsClient
        stats={user.stats}
        playerName={user.name || "Player"}
        playerRole={user.profile?.playerRole || ""}
        playerState={user.profile?.state || ""}
      />
    </div>
  );
}
