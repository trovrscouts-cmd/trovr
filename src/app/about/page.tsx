import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-8 text-white">About Trovr</h1>

          <div className="space-y-8 text-muted-foreground leading-relaxed">

            <section>
              <h2 className="text-white text-xl font-bold mb-3">Our Mission</h2>
              <p>Trovr exists to ensure that no talented cricketer in India goes undiscovered because of a lack of visibility or access. Every day, thousands of players in districts across India bowl at 140+ km/h or score match-winning innings — but without a digital presence, those performances fade into memory.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">What We Do</h2>
              <p>Trovr is a cricket talent discovery platform that connects players, coaches, scouts, and academies on a single platform. We give every cricketer in India a digital presence that follows their career, and give scouts the tools to find exactly the talent they need.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">Who We Serve</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong className="text-white">Players</strong> — Build a verified digital profile, upload performance clips, log AI-verified match statistics</li>
                <li><strong className="text-white">Scouts & Recruiters</strong> — Discover talent using advanced filters, manage shortlists, post trials</li>
                <li><strong className="text-white">Academies</strong> — Manage player rosters, verify enrollments, track performance</li>
                <li><strong className="text-white">Coaches</strong> — Track student progress, showcase certifications, get discovered</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">Founders</h2>
              <div className="space-y-6">
                <div className="p-4 bg-card border border-border rounded-lg">
                  <h3 className="text-white font-bold text-lg">Anushrav Mishra</h3>
                  <p className="text-sm font-semibold text-accent mb-2">Co-Founder & Chief Executive Officer (CEO)</p>
                  <p className="text-sm">Leads Trovr's vision, business strategy, partnerships, and overall growth. Also jointly oversees the company's financial planning and operations.</p>
                </div>
                
                <div className="p-4 bg-card border border-border rounded-lg">
                  <h3 className="text-white font-bold text-lg">Anoushka Yadav</h3>
                  <p className="text-sm font-semibold text-accent mb-2">Co-Founder & Chief Technology Officer (CTO)</p>
                  <p className="text-sm">Leads Trovr's technology, product development, and platform architecture. Also jointly oversees the company's financial planning and operations.</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">Business Information</h2>
              <div className="p-4 bg-card border border-border rounded-lg space-y-2 text-sm">
                <p><span className="text-white font-medium">Legal Owner:</span> Anoushka Yadav and Anushrav Mishra</p>
                <p><span className="text-white font-medium">Brand:</span> Trovr</p>
                <p><span className="text-white font-medium">Country:</span> India</p>
                <p><span className="text-white font-medium">Website:</span> https://www.trovr.in</p>
                <p><span className="text-white font-medium">Contact:</span> trovrscouts@gmail.com</p>
              </div>
            </section>

          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
