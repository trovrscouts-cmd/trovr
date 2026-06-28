import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import StatsViewClient from "./StatsViewClient";
import BackButton from "@/components/ui/BackButton";

export default async function StatsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      stats: { orderBy: { date: 'desc' } }
    }
  });

  if (!user) return null;

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto pb-10">
      <BackButton />
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2 text-white">My Stats</h1>
        <p className="text-muted-foreground">Upload and verify your match performances.</p>
      </div>

      <StatsViewClient stats={user.stats} playerName={user.name || "Player"} />
    </div>
  );
}
