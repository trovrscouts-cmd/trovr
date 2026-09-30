import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import AcademyShowcaseClient from "./AcademyShowcaseClient";

export const dynamic = "force-dynamic";

export default async function AcademyShowcasePage() {
  const session = await auth();

  // Must be logged in
  if (!session?.user?.id) {
    redirect("/auth/signin?callbackUrl=/academy-showcase");
  }

  const academies = await prisma.user.findMany({
    where: {
      role: "ACADEMY",
      accountStatus: "ACTIVE",
    },
    include: {
      profile: true,
    },
    orderBy: { academyRanking: "desc" },
    take: 50,
  });

  // Get player counts and coach counts per academy
  const academyData = await Promise.all(
    academies.map(async (academy) => {
      const [playerCount, coachCount] = await Promise.all([
        prisma.profile.count({
          where: { academyId: academy.id, academyVerified: true }
        }),
        (prisma as any).academyCoach.count({
          where: { academyId: academy.id, status: "ACCEPTED" }
        }),
      ]);

      return {
        ...academy,
        playerCount,
        coachCount,
      };
    })
  );

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="font-heading text-5xl font-black text-white mb-3">
              Cricket <span className="text-[#FF6B1A]">Academies</span>
            </h1>
            <p className="text-[#8B949E] text-lg max-w-2xl mx-auto">
              Discover the best cricket academies across India. Ranked by player
              development, coaching quality and talent outcomes.
            </p>
          </div>
          <AcademyShowcaseClient academies={academyData} />
        </div>
      </div>
      <Footer />
    </>
  );
}