import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import BackButton from "@/components/ui/BackButton";
import ReportButton from "@/components/ui/ReportButton";
import VerifiedBadges from "@/components/ui/VerifiedBadges";
import { MapPin, Building2 } from "lucide-react";

export default async function AcademyPublicProfile({ params }: { params: { id: string } }) {
  const { id } = await params;
  const session = await auth();
  const isOwner = session?.user?.id === id;

  const academy = await prisma.user.findUnique({
    where: { id, role: "ACADEMY" },
    include: { profile: true }
  });

  if (!academy) notFound();
  const profile = academy.profile;

  return (
    <div className="min-h-screen bg-background pb-20 max-w-3xl mx-auto px-4 pt-8">
      <BackButton />
      <div className="flex items-center gap-5 mb-6 mt-4">
        <div className="w-24 h-24 rounded-full bg-card overflow-hidden flex items-center justify-center text-3xl font-bold text-muted-foreground border-4 border-background">
          {academy.image ? <img src={academy.image} className="w-full h-full object-cover" alt="" /> : academy.name?.charAt(0)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-heading font-bold text-white">{academy.name}</h1>
            <VerifiedBadges isVerified={profile?.isVerified} academyVerified={profile?.academyVerified} role="ACADEMY" />
          </div>
          <p className="text-muted-foreground flex items-center gap-1 mt-1"><Building2 className="w-4 h-4" /> Cricket Academy</p>
          {(profile?.city || profile?.state) && (
            <p className="text-muted-foreground text-sm flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" /> {[profile?.city, profile?.state].filter(Boolean).join(", ")}</p>
          )}
        </div>
      </div>
      {!isOwner && <ReportButton reportedUserId={academy.id} reportedUserName={academy.name || "this academy"} />}
    </div>
  );
}
