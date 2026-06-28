import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function GuidelinesPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-8 text-white">Community Guidelines</h1>
          <div className="space-y-6 text-muted-foreground text-sm leading-relaxed">
            <p>1. Respect all players, coaches, scouts, and academies on the platform.</p>
            <p>2. Share authentic performance clips and scorecard links.</p>
            <p>3. Bullying, harassment, or sharing inappropriate content will result in an immediate ban.</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
