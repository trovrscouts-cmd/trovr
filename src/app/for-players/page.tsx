import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import Link from "next/link";

export default function ForPlayersPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="font-heading text-5xl font-bold mb-6 text-white">For Players</h1>
          <p className="text-xl text-muted-foreground mb-12">Trovr gives every cricketer in India — from gully to ground — a platform to be seen.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {[
              { title: "Build your digital profile", desc: "Create a complete profile with your bio, stats, bowling style, and career history. Your profile is indexed and searchable by scouts across India." },
              { title: "Upload performance clips", desc: "Share batting, bowling, and fielding footage directly from matches. Scouts watch these clips to evaluate your technique and temperament." },
              { title: "AI performance insights", desc: "Get data-driven analysis of your recent form. Our AI identifies trends, strengths, and areas to work on — like a personal analyst in your pocket." },
              { title: "Apply to trials", desc: "Browse open trials posted by scouts and academies. Apply in one click with your profile pre-filled." },
              { title: "Verified stats", desc: "Upload your match scorecard and AI verifies your stats — giving scouts confidence that your numbers are real." },
              { title: "Academy badges", desc: "If you're part of a registered academy, get a verified badge on your profile that scouts trust." },
            ].map(f => (
              <div key={f.title} className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-bold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/auth/signup?role=player">
              <button className="px-8 py-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl text-lg">
                Create Your Free Profile →
              </button>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
