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
              <p>Trovr is owned and operated by <strong className="text-white">Anoushka Yadav and Anushrav Mishra</strong>. Trovr operates the website trovr.in and provides a professional network and talent discovery service for the cricket community.</p>
              <p className="mt-2">Contact email: <strong className="text-white">trovrscouts@gmail.com</strong></p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">2. Information We Collect</h2>
              <p>To provide you with a professional and secure platform, we collect information across three main categories:</p>
              <h3 className="text-white font-semibold mt-4 mb-2">A. Information You Provide</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Registration details such as your name, email address, and phone number.</li>
                <li>Profile information including biographical details, professional history, and media (photos/videos).</li>
                <li>Cricket performance statistics, match data, and any content you post or share.</li>
                <li>Billing and payment information necessary to process subscriptions securely.</li>
              </ul>
              <h3 className="text-white font-semibold mt-4 mb-2">B. Information From Others</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Authentication data if you choose to sign in using third-party services.</li>
                <li>Endorsements, performance verifications, or messages provided by other users (e.g., coaches or scouts).</li>
              </ul>
              <h3 className="text-white font-semibold mt-4 mb-2">C. Information We Automatically Collect</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Device attributes, browser type, and IP address for security and optimization.</li>
                <li>Usage data, including your interactions with features, pages visited, and session durations.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">3. How We Use Your Information</h2>
              <p>We use the data we collect to provide, personalize, and improve our services. Specifically, we use it to:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Create, authenticate, and manage your professional account.</li>
                <li>Display your profile to relevant scouts, academies, and coaches within the network.</li>
                <li>Process transactions and maintain accurate billing records.</li>
                <li>Communicate with you regarding account updates, security alerts, and relevant platform activity.</li>
                <li>Provide automated, data-driven performance insights and analysis.</li>
                <li>Enhance platform security and prevent fraudulent activity.</li>
                <li>Comply with applicable legal requirements.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">4. Data Sharing and Disclosure</h2>
              <p>We respect your privacy and do not sell your personal data. We only share information in the following ways:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li><strong className="text-white">With Other Users:</strong> As intended by the platform, based on your profile visibility settings (e.g., sharing your stats with scouts).</li>
                <li><strong className="text-white">Payment Processors:</strong> To securely process and manage your subscription payments. We do not store full credit card numbers on our servers.</li>
                <li><strong className="text-white">Cloud Service Providers:</strong> To host our secure databases, store media files, and maintain our global infrastructure.</li>
                <li><strong className="text-white">Authentication Partners:</strong> To enable secure sign-in flows if you use third-party accounts.</li>
                <li><strong className="text-white">Analytics and AI Services:</strong> To deliver performance insights and improve platform functionality.</li>
                <li><strong className="text-white">Legal Obligations:</strong> When legally required to do so by law enforcement or regulatory authorities.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">5. Data Security and Retention</h2>
              <p>We implement industry-standard security measures, including encrypted connections (HTTPS), secure server hosting, and strict access controls to protect your data. We retain your personal data for as long as your account is active or as needed to provide you services, and as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">6. Your Rights and Choices</h2>
              <p>You have control over your data. Depending on your jurisdiction, you have the right to:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Access the personal data we hold about you.</li>
                <li>Request correction of inaccurate or incomplete data.</li>
                <li>Request deletion of your account and associated personal data.</li>
                <li>Manage your communication preferences and profile visibility.</li>
              </ul>
              <p className="mt-2">To exercise these rights, please email us at <strong className="text-white">trovrscouts@gmail.com</strong>.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">7. Cookies and Similar Technologies</h2>
              <p>We use essential cookies for authentication and session management. These are required for the platform to function securely. We do not use intrusive advertising cookies or sell your browsing data to third-party advertisers.</p>
            </section>

            <section>
              <h2 className="text-white text-xl font-bold mb-3">8. Contact Us</h2>
              <p>If you have any questions or concerns about this Privacy Policy, please contact us at:</p>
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
