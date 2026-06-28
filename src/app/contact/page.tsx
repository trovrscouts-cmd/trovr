import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-8 text-white">Contact Us</h1>
          <div className="space-y-6 text-muted-foreground text-sm leading-relaxed">
            <p>For support, business inquiries, or general questions, please reach out to us at:</p>
            <p className="text-white font-bold">Email: support@trovr.in</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
