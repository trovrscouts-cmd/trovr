import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-5xl font-bold mb-6 text-white">About Trovr</h1>
          <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
            <p>Trovr is India's first cricket talent acquisition platform — built to solve one of Indian cricket's biggest invisible problems: talented cricketers who never get discovered because they lack visibility, not ability.</p>
            <p>Every day, thousands of players in districts across India bowl at 140+ km/h or score match-winning innings in local tournaments. They have the talent. They don't have the platform. Trovr changes that.</p>
            <p>We connect players, coaches, scouts, and academies on a single platform — giving every cricketer in India a digital presence that follows their career, and giving scouts the tools to find exactly the talent they need.</p>
            <h2 className="text-white text-2xl font-bold mt-8">Our Mission</h2>
            <p>To ensure that no talented cricketer in India goes undiscovered because of a lack of visibility or access.</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
