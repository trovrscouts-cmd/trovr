"use client";

import Link from "next/link";

const LINKS = {
  Platform: [
    { label: "For Players",  href: "/for-players" },
    { label: "For Scouts",   href: "/for-scouts" },
    { label: "For Academies",href: "/for-academies" },
    { label: "Pricing",      href: "/pricing" },
    { label: "Leaderboard",  href: "/leaderboard" },
    { label: "Academies",    href: "/academy-showcase" },
  ],
  Company: [
    { label: "About",    href: "/about" },
    { label: "Careers",  href: "/careers" },
    { label: "Press",    href: "/press" },
    { label: "Contact",  href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy",       href: "/privacy" },
    { label: "Terms of Service",     href: "/terms" },
    { label: "Community Guidelines", href: "/guidelines" },
  ],
};

export function Footer() {
  return (
    <footer
      className="w-full pt-20 pb-10 relative"
      style={{
        background: "var(--bg-void)",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-16">

          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="inline-block mb-5">
              <div className="font-heading text-3xl tracking-widest" style={{ color: "var(--text-primary)" }}>
                TROVR<span style={{ color: "var(--saffron-500)" }}>.</span>
              </div>
              <div className="text-[9px] font-mono tracking-[0.2em] uppercase mt-1" style={{ color: "var(--text-disabled)" }}>
                Find Your Game. Get Found.
              </div>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--text-tertiary)" }}>
              India's talent discovery platform for grassroots cricket. We connect players with the opportunities they deserve.
            </p>
            <div
              className="mt-6 pt-5"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <p className="text-xs" style={{ color: "var(--text-disabled)" }}>
                Legal entity: <span style={{ color: "var(--text-secondary)" }}>Anoushka Yadav and Anushrav Mishra</span>
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-disabled)" }}>
                Contact: <span style={{ color: "var(--text-secondary)" }}>trovrscouts@gmail.com</span>
              </p>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group}>
              <div
                className="text-[10px] font-bold tracking-[0.18em] uppercase font-mono mb-5"
                style={{ color: "var(--text-disabled)" }}
              >
                {group}
              </div>
              <ul className="flex flex-col gap-3">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm transition-colors duration-150"
                      style={{ color: "var(--text-tertiary)" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--saffron-400)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-tertiary)"; }}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          <p className="text-xs" style={{ color: "var(--text-disabled)" }}>
            Made for Indian cricket. 🏏
          </p>
          <p className="text-xs" style={{ color: "var(--text-disabled)" }}>
            © {new Date().getFullYear()} Trovr. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}