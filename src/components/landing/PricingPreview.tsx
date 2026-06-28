import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PricingPreview() {
  return (
    <section className="py-24 bg-muted/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-4xl font-bold mb-4">Simple, transparent pricing</h2>
          <p className="text-lg text-muted-foreground">
            Start for free, upgrade when you need more power and visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="p-8 rounded-2xl bg-card border border-border shadow-sm flex flex-col">
            <h3 className="font-heading text-2xl font-bold mb-2">Free</h3>
            <div className="text-muted-foreground mb-6">Perfect for getting started</div>
            <div className="text-4xl font-bold mb-8">₹0<span className="text-lg font-normal text-muted-foreground">/mo</span></div>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> 5 performance clips</li>
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> 20 match stat entries</li>
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> Basic profile</li>
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> Community access</li>
            </ul>
            <Link href="/auth/signup?role=player" className="w-full">
              <Button variant="outline" className="w-full h-12 text-base font-semibold">Join for Free</Button>
            </Link>
          </div>

          {/* Pro Tier */}
          <div className="p-8 rounded-2xl bg-primary text-primary-foreground border-2 border-accent shadow-xl relative flex flex-col transform md:-translate-y-4">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent text-accent-foreground px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Most Popular
            </div>
            <h3 className="font-heading text-2xl font-bold mb-2 text-white">Pro</h3>
            <div className="text-primary-foreground/80 mb-6">For serious cricketers</div>
            <div className="text-4xl font-bold mb-8 text-white">₹199<span className="text-lg font-normal text-primary-foreground/70">/mo</span></div>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent" /> Unlimited clips (1080p)</li>
              <li className="flex items-center gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent" /> 1 Free Profile Boost / month</li>
              <li className="flex items-center gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent" /> AI Performance Analysis</li>
              <li className="flex items-center gap-3 text-sm text-white"><Check className="w-5 h-5 text-accent" /> Pro Player badge</li>
            </ul>
            <Link href="/pricing" className="w-full">
              <Button className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground text-base font-bold">Go Pro</Button>
            </Link>
          </div>

          {/* Elite Tier */}
          <div className="p-8 rounded-2xl bg-card border border-border shadow-sm flex flex-col">
            <h3 className="font-heading text-2xl font-bold mb-2">Elite</h3>
            <div className="text-muted-foreground mb-6">Maximum visibility</div>
            <div className="text-4xl font-bold mb-8">₹499<span className="text-lg font-normal text-muted-foreground">/mo</span></div>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> Everything in Pro</li>
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> "Feature Me" Homepage Slot</li>
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> Direct chat with academies</li>
              <li className="flex items-center gap-3 text-sm"><Check className="w-5 h-5 text-success" /> Monthly video review by coach</li>
            </ul>
            <Link href="/pricing" className="w-full">
              <Button variant="outline" className="w-full h-12 text-base font-semibold">View Elite</Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
