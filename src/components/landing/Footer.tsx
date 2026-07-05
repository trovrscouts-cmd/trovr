import Link from "next/link";
import { Globe, MessageCircle, Video, User, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-background border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
          <div className="md:col-span-1">
            <Link href="/" className="flex flex-col mb-4">
              <span className="font-heading text-3xl font-bold tracking-tight text-foreground leading-none">
                Trovr<span className="text-accent">.</span>
              </span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">
                Find your game. Get found.
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              India's talent discovery platform for grassroots cricket. We connect players with the opportunities they deserve.
            </p>
            <div className="mt-4 pt-4 border-t border-border/30">
              <p className="text-xs text-muted-foreground">Legal Name: <span className="text-foreground font-medium">Anoushka Yadav and Anushrav Mishra</span></p>
              <p className="text-xs text-muted-foreground mt-1">Operating as: Trovr</p>
              <p className="text-xs text-muted-foreground mt-1">Contact: <span className="text-foreground">trovrscouts@gmail.com</span></p>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-4 text-foreground">Platform</h4>
            <ul className="space-y-3">
              <li><Link href="/for-players" className="text-sm text-muted-foreground hover:text-accent transition-colors">For Players</Link></li>
              <li><Link href="/for-scouts" className="text-sm text-muted-foreground hover:text-accent transition-colors">For Scouts</Link></li>
              <li><Link href="/for-academies" className="text-sm text-muted-foreground hover:text-accent transition-colors">For Academies</Link></li>
              <li><Link href="/pricing" className="text-sm text-muted-foreground hover:text-accent transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-foreground">Company</h4>
            <ul className="space-y-3">
              <li><Link href="/about" className="text-sm text-muted-foreground hover:text-accent transition-colors">About Us</Link></li>
              <li><Link href="/careers" className="text-sm text-muted-foreground hover:text-accent transition-colors">Careers</Link></li>
              <li><Link href="/press" className="text-sm text-muted-foreground hover:text-accent transition-colors">Press</Link></li>
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-accent transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-foreground">Legal</h4>
            <ul className="space-y-3">
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-accent transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-accent transition-colors">Terms of Service</Link></li>
              <li><Link href="/guidelines" className="text-sm text-muted-foreground hover:text-accent transition-colors">Community Guidelines</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border/50 gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            Made with <Heart className="w-4 h-4 text-destructive fill-destructive" /> for Indian cricket
          </div>
          
          <div className="flex items-center space-x-4 text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors"><MessageCircle className="w-5 h-5" /></a>
            <a href="#" className="hover:text-foreground transition-colors"><Video className="w-5 h-5" /></a>
            <a href="#" className="hover:text-foreground transition-colors"><User className="w-5 h-5" /></a>
            <a href="#" className="hover:text-foreground transition-colors"><Globe className="w-5 h-5" /></a>
          </div>

          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Trovr. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
