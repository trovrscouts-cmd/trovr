import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function GuidelinesPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-2 text-white">Community Guidelines</h1>
          <p className="text-muted-foreground mb-8">Last updated: July 5, 2026</p>

          <div className="space-y-8 text-muted-foreground leading-relaxed">

            <section>
              <p>Trovr is a professional cricket talent platform. These guidelines ensure it remains a safe, credible, and productive space for everyone.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">1. Be Honest</h2>
              <p>All statistics, achievements, and credentials you upload must be accurate. Trovr uses AI verification for match statistics. Uploading false data is grounds for immediate account suspension. Scouts and academies rely on your data to make real decisions — respect that trust.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">2. Be Professional</h2>
              <p>Treat all users — players, coaches, scouts, and academy staff — with respect. Harassment, abusive language, or discriminatory content of any kind is not tolerated and will result in account termination.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">3. Protect Privacy</h2>
              <p>Do not share other users' personal contact details, private messages, or any information they have not made public. Do not take screenshots of private conversations and share them publicly.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">4. Keep Content Appropriate</h2>
              <p>Trovr is used by cricketers of all ages including minors. All content — posts, profile photos, clips, and messages — must be appropriate for a professional sports platform. No adult content, graphic violence, or offensive material.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">5. No Spam or Solicitation</h2>
              <p>Do not use Trovr to send unsolicited promotional messages. Scouts and academies may reach out to players about genuine opportunities — this is encouraged. Using the messaging system for commercial spam will result in suspension.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">6. Reporting</h2>
              <p>Use the Report button on any profile to flag violations. Our team reviews all reports within 48 hours. False reports submitted in bad faith will result in action against the reporting account.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">Enforcement</h2>
              <p>Violations may result in content removal, temporary suspension, or permanent account termination depending on severity. Decisions are made by the Trovr team and are final.</p>
              <p className="mt-2">Contact: <strong className="text-white">trovrscouts@gmail.com</strong></p>
            </section>

          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
