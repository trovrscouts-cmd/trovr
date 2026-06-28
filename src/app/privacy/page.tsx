import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-8 text-white">Privacy Policy</h1>
          <div className="space-y-6 text-muted-foreground text-sm leading-relaxed">
            <p><strong className="text-white">Last updated:</strong> {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
            <h2 className="text-white text-xl font-bold">1. Information We Collect</h2>
            <p>We collect information you provide directly: name, email, phone number, cricket statistics, performance clips, and profile photos. We also collect usage data to improve the platform.</p>
            <h2 className="text-white text-xl font-bold">2. How We Use Your Information</h2>
            <p>Your profile information is used to display your cricket identity to scouts and academies. We use analytics to improve our services. We never sell your personal data.</p>
            <h2 className="text-white text-xl font-bold">3. Data Security</h2>
            <p>All data is encrypted in transit and at rest. We use industry-standard security practices and host on enterprise-grade infrastructure.</p>
            <h2 className="text-white text-xl font-bold">4. Contact</h2>
            <p>For privacy concerns, email us at privacy@trovr.in</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
