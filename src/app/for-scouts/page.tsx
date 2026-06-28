import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import Link from "next/link";

export default function ForScoutsPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="font-heading text-5xl font-bold mb-6 text-white">For Scouts</h1>
          <p className="text-xl text-muted-foreground mb-12">Discover top talent seamlessly with data-driven insights and AI.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {[
              { title: "Advanced Search", desc: "Filter players by role, bowling speed, batting style, and more to find exactly what you need." },
              { title: "AI Assistant", desc: "Use our AI to find players that match your specific requirements." },
              { title: "Verified Stats", desc: "Trust the numbers with AI-verified scorecards from players." },
              { title: "Shortlist Talent", desc: "Save promising players to your shortlist for future evaluation." },
              { title: "Post Trials", desc: "Announce trials and accept applications directly through the platform." },
              { title: "Direct Messaging", desc: "Communicate securely with players and their coaches." },
            ].map(f => (
              <div key={f.title} className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-bold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/auth/signup?role=scout">
              <button className="px-8 py-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl text-lg">
                Create Scout Account →
              </button>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
