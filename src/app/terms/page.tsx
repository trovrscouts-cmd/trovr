import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-2 text-white">Terms of Service</h1>
          <p className="text-muted-foreground mb-8">Last updated: July 5, 2026</p>

          <div className="space-y-8 text-muted-foreground leading-relaxed">

            <section>
              <h2 className="text-white text-xl font-bold mb-3">1. Agreement</h2>
              <p>These Terms of Service govern your use of Trovr (trovr.in), owned and operated by <strong className="text-white">Anoushka Yadav and Anushrav Mishra</strong>. By creating an account, you agree to these terms.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">2. Platform Description</h2>
              <p>Trovr is a cricket talent discovery platform that connects players, coaches, scouts, and academies. We provide tools for performance tracking, talent discovery, and professional networking within the cricket ecosystem.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">3. Eligibility</h2>
              <p>You must be at least 13 years old to use Trovr. Users under 18 must have parental or guardian consent. By using Trovr, you confirm you meet these requirements.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">4. User Accounts</h2>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>You are responsible for maintaining the security of your account</li>
                <li>You must provide accurate information during registration</li>
                <li>One person may not maintain multiple accounts</li>
                <li>You may not share your account with others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">5. Subscriptions and Payments</h2>
              <p>Trovr offers free and paid (Pro) subscription plans. Paid subscriptions are billed monthly or annually through Cashfree Payments.</p>
              <ul className="list-disc pl-6 mt-3 space-y-1">
                <li>Subscription fees are charged at the beginning of each billing period</li>
                <li>You may cancel your subscription at any time; access continues until the end of the paid period</li>
                <li>Refunds are not provided for partial billing periods</li>
                <li>We reserve the right to change pricing with 30 days notice</li>
                <li>All prices are in Indian Rupees (INR) and inclusive of applicable taxes</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">6. Refund Policy</h2>
              <p>Given the digital nature of our services:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Subscription fees are non-refundable once a billing period has started</li>
                <li>If you experience a technical issue preventing access, contact us within 7 days at trovrscouts@gmail.com and we will review your case</li>
                <li>Accidental charges or duplicate payments will be refunded within 5-7 business days</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">7. Acceptable Use</h2>
              <p>You agree not to:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Upload false or misleading cricket statistics</li>
                <li>Impersonate other players, coaches, or organizations</li>
                <li>Use the platform to harass, abuse, or harm other users</li>
                <li>Attempt to access other users' accounts or private data</li>
                <li>Use automated tools to scrape or collect data from the platform</li>
                <li>Upload content that infringes intellectual property rights</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">8. Content Ownership</h2>
              <p>You retain ownership of content you upload (photos, videos, statistics). By uploading, you grant Trovr a non-exclusive license to display this content on the platform. We will not sell your content to third parties.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">9. Limitation of Liability</h2>
              <p>Trovr provides the platform as-is. We are not responsible for: the accuracy of user-submitted statistics, outcomes of scouting or recruitment processes, or any indirect damages arising from platform use. Our maximum liability is limited to the subscription fees paid in the last 3 months.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">10. Termination</h2>
              <p>We may suspend or terminate accounts that violate these terms. You may delete your account at any time from your settings page.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">11. Governing Law</h2>
              <p>These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in India.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">12. Contact</h2>
              <div className="mt-2 p-4 bg-card border border-border rounded-lg">
                <p className="text-white font-medium">Anoushka Yadav and Anushrav Mishra</p>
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
