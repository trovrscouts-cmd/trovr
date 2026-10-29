"use client";

import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Zap, ShieldCheck, Trophy, Users } from "lucide-react";

const ROLES = [
  { label: "Cricketers", color: "var(--jade-400)",    href: "/for-players" },
  { label: "Scouts",     color: "var(--role-scout)",  href: "/for-scouts" },
  { label: "Academies",  color: "var(--gold-400)",    href: "/for-academies" },
  { label: "Coaches",    color: "var(--saffron-400)", href: "/auth/signup" },
];

const PILLS = [
  { icon: <ShieldCheck className="w-3 h-3" />, text: "AI-Verified Scorecards" },
  { icon: <Zap className="w-3 h-3" />,         text: "Live IQ Score" },
  { icon: <Trophy className="w-3 h-3" />,       text: "India Leaderboard" },
  { icon: <Users className="w-3 h-3" />,        text: "Verified Scouts" },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [roleIdx, setRoleIdx] = useState(0);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY    = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const textY  = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const fadeOp = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  useEffect(() => {
    setMounted(true);
    const t = setInterval(() => setRoleIdx((i) => (i + 1) % ROLES.length), 2400);
    return () => clearInterval(t);
  }, []);

  const role = ROLES[roleIdx];

  return (
    <section
      ref={ref}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* ── Background ── */}
      <motion.div
        style={mounted ? { y: bgY } : {}}
        className="absolute inset-0 z-0"
      >
        {/* Base */}
        <div className="absolute inset-0" style={{ background: "var(--bg-void)" }} />

        {/* Cricket grid */}
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />

        {/* Centre glow — pitch */}
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 70% 55% at 50% 65%, rgba(13,160,80,0.07) 0%, transparent 70%)" }}
        />

        {/* Saffron top-right accent */}
        <div
          className="absolute top-0 right-0 w-[700px] h-[700px] opacity-[0.12]"
          style={{ background: "radial-gradient(circle at 85% 5%, var(--saffron-500) 0%, transparent 55%)" }}
        />

        {/* Cricket ball graphic */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2.5 }}
          className="absolute right-[6%] top-[18%] hidden lg:block"
        >
          <div className="relative w-80 h-80">
            {/* Ball outline */}
            <div
              className="absolute inset-0 rounded-full border-[18px] border-[var(--saffron-700)] opacity-10"
            />
            {/* Inner glow */}
            <div
              className="absolute inset-8 rounded-full opacity-[0.05]"
              style={{ background: "radial-gradient(circle, var(--saffron-400) 0%, transparent 70%)" }}
            />
            {/* Seam SVG */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-[0.07]">
              <path d="M18 50 Q33 18 50 50 Q67 82 82 50" stroke="var(--saffron-500)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M18 50 Q33 82 50 50 Q67 18 82 50" stroke="var(--saffron-500)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </motion.div>

        {/* Bottom fade */}
        <div
          className="absolute bottom-0 left-0 right-0 h-56"
          style={{ background: "linear-gradient(to top, var(--bg-void) 0%, transparent 100%)" }}
        />
      </motion.div>

      {/* ── Floating pills (desktop) ── */}
      {mounted && (
        <>
          {[
            { delay: 1.6, pos: "left-[3%] top-[38%]", pill: PILLS[0] },
            { delay: 1.8, pos: "right-[3%] top-[44%]", pill: PILLS[1] },
            { delay: 2.0, pos: "left-[3%] bottom-[30%]", pill: PILLS[2] },
          ].map(({ delay, pos, pill }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay, duration: 0.5 }}
              className={`absolute ${pos} hidden xl:flex items-center gap-2 px-3 py-2 rounded-full glass border border-white/[0.08]`}
            >
              <span className="text-[var(--saffron-400)]">{pill.icon}</span>
              <span className="text-[var(--text-tertiary)] text-xs font-medium font-mono">{pill.text}</span>
            </motion.div>
          ))}
        </>
      )}

      {/* ── Main content ── */}
      <motion.div
        style={mounted ? { y: textY, opacity: fadeOp } : {}}
        className="relative z-10 text-center px-4 max-w-5xl mx-auto"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-10"
          style={{
            background: "rgba(232,106,0,0.10)",
            border: "1px solid rgba(232,106,0,0.22)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--saffron-500)] animate-blink" />
          <span className="text-[var(--saffron-400)] text-xs font-bold tracking-[0.12em] uppercase font-mono">
            India's Cricket Talent Platform
          </span>
        </motion.div>

        {/* Headline — staggered reveal */}
        {["FIND YOUR", "GAME.", "GET"].map((line, i) => (
          <div key={i} className="overflow-hidden">
            <motion.div
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.85, delay: 0.3 + i * 0.14, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1
                className="font-heading leading-[0.9] tracking-wide"
                style={{
                  fontSize: "clamp(3.5rem, 10vw, 8rem)",
                  color: i === 1 ? "var(--saffron-500)" : "var(--text-primary)",
                }}
              >
                {line === "GET" && mounted ? (
                  <>
                    GET{" "}
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={roleIdx}
                        initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -16, filter: "blur(8px)" }}
                        transition={{ duration: 0.35 }}
                        style={{ color: role.color }}
                      >
                        {role.label.toUpperCase()}
                      </motion.span>
                    </AnimatePresence>
                  </>
                ) : line}
              </h1>
            </motion.div>
          </div>
        ))}

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.85 }}
          className="text-base md:text-lg max-w-lg mx-auto mt-8 mb-10 leading-relaxed"
          style={{ color: "var(--text-tertiary)" }}
        >
          Trovr connects cricket talent across India with scouts, academies, and coaches — powered by AI-verified stats and real performance data.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.0 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14"
        >
          <Link
            href="/auth/signup"
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-base text-white transition-all duration-200 active:scale-[0.97]"
            style={{
              background: "var(--saffron-500)",
              boxShadow: "0 4px 24px rgba(232,106,0,0.35)",
            }}
          >
            Start for Free
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
          </Link>
          <Link
            href="/auth/signin"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-medium text-base transition-all duration-200"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.09)",
              color: "var(--text-secondary)",
            }}
          >
            Sign In
          </Link>
        </motion.div>

        {/* Role links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="flex flex-wrap items-center justify-center gap-6"
        >
          {ROLES.map((r) => (
            <Link
              key={r.label}
              href={r.href}
              className="flex items-center gap-2 text-xs font-medium transition-colors duration-150 group"
              style={{ color: "var(--text-disabled)" }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full group-hover:scale-125 transition-transform"
                style={{ background: r.color }}
              />
              For {r.label}
            </Link>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Stats bar ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.5 }}
        className="absolute bottom-8 left-0 right-0 z-10 flex justify-center px-4"
      >
        <div
          className="flex items-center gap-6 sm:gap-10 px-6 py-3 rounded-2xl"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            backdropFilter: "blur(12px)",
          }}
        >
          {PILLS.map((p, i) => (
            <div key={i} className="flex items-center gap-2">
              <span style={{ color: "var(--saffron-500)" }}>{p.icon}</span>
              <span
                className="hidden sm:block text-xs font-mono"
                style={{ color: "var(--text-disabled)" }}
              >
                {p.text}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1 }}
        className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="w-5 h-8 rounded-full flex items-start justify-center pt-1.5"
          style={{ border: "1px solid rgba(255,255,255,0.12)" }}
        >
          <div
            className="w-1 h-2 rounded-full"
            style={{ background: "rgba(255,255,255,0.2)" }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}