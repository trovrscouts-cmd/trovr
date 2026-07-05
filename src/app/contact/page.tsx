import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Mail, Globe, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <div className="pt-32 pb-24 bg-background min-h-screen">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="font-heading text-4xl font-bold mb-4 text-white">Contact Us</h1>
          <p className="text-muted-foreground text-lg mb-12">Get in touch with the Trovr team.</p>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-4">Business Details</h2>
              <div className="space-y-3 text-muted-foreground">
                <p><span className="text-white font-medium">Legal Name:</span> Anoushka Yadav and Anushrav Mishra</p>
                <p><span className="text-white font-medium">Brand Name:</span> Trovr</p>
                <p><span className="text-white font-medium">Country:</span> India</p>
                <p><span className="text-white font-medium">Website:</span> https://www.trovr.in</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-4">Get In Touch</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Mail className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Email</p>
                    <a href="mailto:trovrscouts@gmail.com" className="text-accent hover:underline">trovrscouts@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Globe className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Website</p>
                    <a href="https://www.trovr.in" className="text-accent hover:underline">www.trovr.in</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Clock className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Response Time</p>
                    <p className="text-muted-foreground">We respond within 24-48 hours on business days.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-2">For Payment & Billing Issues</h2>
              <p className="text-muted-foreground text-sm">For subscription or payment related queries, email us at <a href="mailto:trovrscouts@gmail.com" className="text-accent hover:underline">trovrscouts@gmail.com</a> with your registered email address and we will resolve it within 2 business days.</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
