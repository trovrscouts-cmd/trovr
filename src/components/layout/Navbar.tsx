"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "For Players", href: "/for-players" },
    { label: "For Scouts", href: "/for-scouts" },
    { label: "For Academies", href: "/for-academies" },
    { label: "Pricing", href: "/#pricing" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-b border-border shadow-sm py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
          <Link href="/" className="flex flex-col">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground leading-none">
              Trovr<span className="text-accent">.</span>
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mt-1">
              Find your game. Get found.
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-foreground/80 hover:text-accent transition-colors"
              >
                {link.label}
              </Link>
            ))}

            {session && (
              <Link
                href="/leaderboard"
                className="text-sm text-muted-foreground hover:text-white transition-colors"
              >
                Leaderboard
              </Link>
            )}

            {session && (
              <Link
                href="/academy-showcase"
                className="text-sm text-muted-foreground hover:text-white transition-colors"
              >
                Academies
              </Link>
            )}
          </nav>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center space-x-4">
            {session ? (
              <Link
                href={`/dashboard/${
                  (session.user as any)?.role?.toLowerCase() || "player"
                }`}
              >
                <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button
                    variant="ghost"
                    className="font-medium hover:bg-white/5"
                  >
                    Sign In
                  </Button>
                </Link>

                <Link href="/auth/signup">
                  <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                    {isScrolled ? "Join Free" : "Join Now — It's Free"}
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-foreground p-2"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-background flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <Link
                href="/"
                className="flex flex-col"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="font-heading text-2xl font-bold tracking-tight text-foreground leading-none">
                  Trovr<span className="text-accent">.</span>
                </span>
              </Link>

              <button
                className="p-2 text-muted-foreground hover:text-foreground"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex flex-col px-6 py-8 space-y-6 flex-1 overflow-y-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-xl font-medium text-foreground hover:text-accent transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}

              {session && (
                <Link
                  href="/leaderboard"
                  className="text-xl font-medium text-foreground hover:text-accent transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Leaderboard
                </Link>
              )}

              {session && (
                <Link
                  href="/academy-showcase"
                  className="text-xl font-medium text-foreground hover:text-accent transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Academies
                </Link>
              )}
            </nav>

            <div className="p-6 border-t border-border/50 flex flex-col space-y-4">
              {session ? (
                <Link
                  href={`/dashboard/${
                    (session.user as any)?.role?.toLowerCase() || "player"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-6 font-semibold">
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/signin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <Button
                      variant="secondary"
                      className="w-full text-lg py-6"
                    >
                      Sign In
                    </Button>
                  </Link>

                  <Link
                    href="/auth/signup"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-6 font-semibold">
                      Join Now — It's Free
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}