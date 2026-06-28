import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import Link from "next/link";

export default function ForAcademiesPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="font-heading text-5xl font-bold mb-6 text-white">For Academies</h1>
          <p className="text-xl text-muted-foreground mb-12">Manage your roster, verify players, and build your academy's reputation.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {[
              { title: "Academy Roster", desc: "Keep track of all your players in one place and verify their association." },
              { title: "Coaching Staff", desc: "Invite coaches to your academy and showcase your coaching team." },
              { title: "Verified Badges", desc: "Your verified players get an academy badge on their profile." },
              { title: "Post Trials", desc: "Announce academy intake trials and manage applications easily." },
              { title: "Public Profile", desc: "Showcase your facilities, establishment year, and BCCI affiliation status." },
              { title: "Analytics", desc: "Track how many scouts are viewing your academy's profile." },
            ].map(f => (
              <div key={f.title} className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-bold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/auth/signup?role=academy">
              <button className="px-8 py-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl text-lg">
                Register Your Academy →
              </button>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
