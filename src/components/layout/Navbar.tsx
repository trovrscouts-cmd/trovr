"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";

const NAV_LINKS = [
  { label: "For Players", href: "/for-players" },
  { label: "For Scouts", href: "/for-scouts" },
  { label: "For Academies", href: "/for-academies" },
  { label: "Pricing", href: "/#pricing" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const role = (session?.user as any)?.role?.toLowerCase() || "player";

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "frosted border-b border-white/[0.06] py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex flex-col group">
            <span className="font-heading text-2xl text-[var(--text-primary)] leading-none tracking-widest">
              TROVR<span className="text-[var(--saffron-500)]">.</span>
            </span>
            <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-[0.2em] font-mono mt-0.5">
              Find Your Game. Get Found.
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
              >
                {l.label}
              </Link>
            ))}
            {session && (
              <>
                <Link href="/leaderboard" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150">
                  Leaderboard
                </Link>
                <Link href="/academy-showcase" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150">
                  Academies
                </Link>
              </>
            )}
          </nav>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <Link
                href={`/dashboard/${role}`}
                className="px-5 py-2.5 rounded-full bg-[var(--saffron-500)] hover:bg-[var(--saffron-400)] text-white text-sm font-bold transition-all duration-200 active:scale-[0.97] shadow-[0_4px_20px_rgba(232,106,0,0.3)]"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="px-5 py-2.5 rounded-full text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-5 py-2.5 rounded-full bg-[var(--saffron-500)] hover:bg-[var(--saffron-400)] text-white text-sm font-bold transition-all duration-200 active:scale-[0.97] shadow-[0_4px_20px_rgba(232,106,0,0.3)]"
                >
                  {scrolled ? "Join Free" : "Join Now — It's Free"}
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[60] flex flex-col"
            style={{ background: "var(--bg-base)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06]">
              <span className="font-heading text-2xl text-[var(--text-primary)] tracking-widest">
                TROVR<span className="text-[var(--saffron-500)]">.</span>
              </span>
              <button
                className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Links */}
            <nav className="flex flex-col px-6 py-8 gap-1 flex-1 overflow-y-auto">
              {NAV_LINKS.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-4 border-b border-white/[0.04] text-lg font-medium text-[var(--text-primary)] hover:text-[var(--saffron-400)] transition-colors"
                  >
                    {l.label}
                    <span className="text-[var(--text-disabled)]">→</span>
                  </Link>
                </motion.div>
              ))}
              {session && (
                <>
                  <Link href="/leaderboard" onClick={() => setOpen(false)} className="flex items-center justify-between py-4 border-b border-white/[0.04] text-lg font-medium text-[var(--text-primary)] hover:text-[var(--saffron-400)] transition-colors">
                    Leaderboard <span className="text-[var(--text-disabled)]">→</span>
                  </Link>
                  <Link href="/academy-showcase" onClick={() => setOpen(false)} className="flex items-center justify-between py-4 border-b border-white/[0.04] text-lg font-medium text-[var(--text-primary)] hover:text-[var(--saffron-400)] transition-colors">
                    Academies <span className="text-[var(--text-disabled)]">→</span>
                  </Link>
                </>
              )}
            </nav>

            {/* Auth actions */}
            <div className="p-6 flex flex-col gap-3 border-t border-white/[0.06]">
              {session ? (
                <Link
                  href={`/dashboard/${role}`}
                  onClick={() => setOpen(false)}
                  className="w-full py-4 rounded-2xl bg-[var(--saffron-500)] text-white text-center text-base font-bold shadow-[0_4px_20px_rgba(232,106,0,0.3)]"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/signup"
                    onClick={() => setOpen(false)}
                    className="w-full py-4 rounded-2xl bg-[var(--saffron-500)] text-white text-center text-base font-bold shadow-[0_4px_20px_rgba(232,106,0,0.3)]"
                  >
                    Join Now — It's Free
                  </Link>
                  <Link
                    href="/auth/signin"
                    onClick={() => setOpen(false)}
                    className="w-full py-4 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-[var(--text-primary)] text-center text-base font-medium"
                  >
                    Sign In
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
