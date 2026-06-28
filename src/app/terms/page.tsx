import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-8 text-white">Terms of Service</h1>
          <div className="space-y-6 text-muted-foreground text-sm leading-relaxed">
            <h2 className="text-white text-xl font-bold">1. User Guidelines</h2>
            <p>You agree to use Trovr in a professional manner. Uploading false statistics or misleading information may result in account suspension.</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
