import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-2 text-white">Privacy Policy</h1>
          <p className="text-muted-foreground mb-8">Last updated: July 5, 2026</p>

          <div className="space-y-8 text-muted-foreground leading-relaxed">

            <section>
              <h2 className="text-white text-xl font-bold mb-3">1. About Us</h2>
              <p>Trovr is owned and operated by <strong className="text-white">Anoushka Yadav</strong>, an individual proprietor based in India. Trovr operates the website trovr.in and provides cricket talent discovery services.</p>
              <p className="mt-2">Contact email: <strong className="text-white">trovrscouts@gmail.com</strong></p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">2. Information We Collect</h2>
              <p>We collect the following information when you use Trovr:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Name, email address, and phone number provided during registration</li>
                <li>Cricket performance statistics and match data you submit</li>
                <li>Profile information including photos, videos, and biographical details</li>
                <li>Payment information processed securely through Cashfree Payments (we do not store card details)</li>
                <li>Usage data including pages visited, features used, and time spent on the platform</li>
                <li>Device information and IP address for security purposes</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">3. How We Use Your Information</h2>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>To create and manage your account on Trovr</li>
                <li>To display your profile to scouts, academies, and coaches on the platform</li>
                <li>To process subscription payments and maintain billing records</li>
                <li>To send you notifications about platform activity relevant to your account</li>
                <li>To provide AI-powered performance analysis features</li>
                <li>To improve our platform based on usage patterns</li>
                <li>To comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">4. Data Sharing</h2>
              <p>We do not sell your personal data. We share data only with:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li><strong className="text-white">Cashfree Payments</strong> — for processing subscription payments</li>
                <li><strong className="text-white">Google</strong> — for OAuth authentication and AI services (Gemini)</li>
                <li><strong className="text-white">Cloudinary</strong> — for storing uploaded images and videos</li>
                <li><strong className="text-white">Supabase</strong> — for secure database hosting</li>
                <li>Other users on the platform as intended by your profile visibility settings</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">5. Data Security</h2>
              <p>We implement industry-standard security measures including encrypted connections (HTTPS), secure database hosting, and limited access controls. Payment data is handled entirely by Cashfree Payments and never stored on our servers.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">6. Your Rights</h2>
              <p>You have the right to:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Access the personal data we hold about you</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your account and associated data</li>
                <li>Withdraw consent for data processing</li>
              </ul>
              <p className="mt-2">To exercise these rights, email us at <strong className="text-white">trovrscouts@gmail.com</strong></p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">7. Cookies</h2>
              <p>We use essential cookies for authentication and session management. We do not use advertising cookies or sell browsing data.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">8. Contact</h2>
              <p>For any privacy-related concerns, contact us at:</p>
              <div className="mt-2 p-4 bg-card border border-border rounded-lg">
                <p className="text-white font-medium">Anoushka Yadav</p>
                <p>Operating as: Trovr</p>
                <p>Email: trovrscouts@gmail.com</p>
                <p>Website: https://www.trovr.in</p>
              </div>
            </section>

          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
