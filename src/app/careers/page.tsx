import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function CareersPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-8 text-white">Careers at Trovr</h1>
          <div className="space-y-6 text-muted-foreground text-sm leading-relaxed">
            <p>Join our mission to democratize cricket talent discovery in India. We are always looking for passionate engineers, designers, and cricket experts.</p>
            <p>Currently, there are no open positions. Check back later!</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
