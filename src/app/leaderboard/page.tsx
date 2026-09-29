import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import LeaderboardClient from "./LeaderboardClient";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand",
  "Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan",
  "Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal"
];

export default async function LeaderboardPage({
  searchParams
}: {
  searchParams: { role?: string; state?: string }
}) {
  const session = await auth();

  // Must be logged in to view leaderboard
  if (!session?.user?.id) {
    redirect("/auth/signin?callbackUrl=/leaderboard");
  }

  const { role = "BATTING", state } = await searchParams;

  const whereClause: any = {
    iqScore: { gt: 0 },
    isProvisional: false, // Only non-provisional scores on leaderboard
  };
  if (role) whereClause.playerRole = role;
  if (state) whereClause.state = state;

  const entries = await prisma.leaderboardEntry.findMany({
    where: whereClause,
    include: {
      user: { include: { profile: true } }
    },
    orderBy: { iqScore: "desc" },
    take: 50,
  });

  const ranked = entries.map((e, i) => ({ ...e, rank: i + 1 }));

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="font-heading text-5xl font-black text-white mb-3">
              Trovr <span className="text-[#FF6B1A]">Leaderboard</span>
            </h1>
            <p className="text-[#8B949E] text-lg">
              India's top cricket talent, ranked by Trovr IQ Score. Updated weekly.
            </p>
          </div>
          <LeaderboardClient
            entries={ranked}
            selectedRole={role}
            selectedState={state}
            states={INDIAN_STATES}
          />
        </div>
      </div>
      <Footer />
    </>
  );
}