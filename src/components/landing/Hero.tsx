"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Zap, Shield, Users, Trophy } from "lucide-react";

const ROLES = [
  { label: "Cricketers", color: "#22C55E", href: "/for-players" },
  { label: "Scouts", color: "#378ADD", href: "/for-scouts" },
  { label: "Academies", color: "#F5C842", href: "/for-academies" },
  { label: "Coaches", color: "#FF6B1A", href: "/auth/signup" },
];

const STATS = [
  { icon: <Users className="w-4 h-4" />, value: "Built for", label: "Indian Cricket" },
  { icon: <Shield className="w-4 h-4" />, value: "AI-Verified", label: "Scorecards" },
  { icon: <Zap className="w-4 h-4" />, value: "Real-time", label: "IQ Scores" },
  { icon: <Trophy className="w-4 h-4" />, value: "Live", label: "Leaderboard" },
];

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setRoleIndex((i) => (i + 1) % ROLES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const currentRole = ROLES[roleIndex];

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* Background layers */}
      <motion.div
        style={mounted ? { y: bgY } : {}}
        className="absolute inset-0 z-0"
      >
        {/* Deep green base */}
        <div className="absolute inset-0 bg-[#050D07]" />

        {/* Cricket pitch lines */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(90deg, #ffffff 1px, transparent 1px),
              linear-gradient(0deg, #ffffff 1px, transparent 1px)
            `,
            backgroundSize: "80px 80px",
          }}
        />

        {/* Radial glow — pitch */}
        <div className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 60%, rgba(26,92,56,0.35) 0%, transparent 70%)"
          }}
        />

        {/* Orange accent glow top right */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] opacity-20"
          style={{
            background: "radial-gradient(circle at 80% 10%, rgba(255,107,26,0.6) 0%, transparent 60%)"
          }}
        />

        {/* Animated cricket ball */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.06 }}
          transition={{ duration: 2 }}
          className="absolute right-[8%] top-[20%] w-72 h-72 rounded-full border-[20px] border-[#FF6B1A]"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.03 }}
          transition={{ duration: 2, delay: 0.3 }}
          className="absolute right-[8%] top-[20%] w-72 h-72 rounded-full"
          style={{
            background: "radial-gradient(circle at 40% 40%, rgba(255,107,26,0.4) 0%, transparent 70%)"
          }}
        />
        {/* Seam lines on ball */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.04 }}
          transition={{ duration: 2, delay: 0.6 }}
          className="absolute right-[8%] top-[20%] w-72 h-72"
          style={{
            borderRadius: "50%",
            overflow: "hidden",
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <path d="M 20 50 Q 35 20 50 50 Q 65 80 80 50" stroke="rgba(255,107,26,0.3)" strokeWidth="2" fill="none" />
            <path d="M 20 50 Q 35 80 50 50 Q 65 20 80 50" stroke="rgba(255,107,26,0.3)" strokeWidth="2" fill="none" />
          </svg>
        </motion.div>

        {/* Bottom vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-48"
          style={{ background: "linear-gradient(to top, #050D07 0%, transparent 100%)" }}
        />
      </motion.div>

      {/* Floating stat pills */}
      {mounted && (
        <>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.8, duration: 0.6 }}
            className="absolute left-[4%] top-[35%] hidden lg:flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm"
          >
            <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span className="text-white/60 text-xs font-medium">AI Verified Stats</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 2.0, duration: 0.6 }}
            className="absolute right-[4%] top-[45%] hidden lg:flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm"
          >
            <Zap className="w-3 h-3 text-[#F5C842]" />
            <span className="text-white/60 text-xs font-medium">Live IQ Score</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2, duration: 0.6 }}
            className="absolute left-[4%] bottom-[28%] hidden lg:flex items-center gap-2 px-3 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm"
          >
            <Trophy className="w-3 h-3 text-[#FF6B1A]" />
            <span className="text-white/60 text-xs font-medium">India Leaderboard</span>
          </motion.div>
        </>
      )}

      {/* Main content */}
      <motion.div
        style={mounted ? { y: textY, opacity } : {}}
        className="relative z-10 text-center px-4 max-w-5xl mx-auto"
      >
        {/* Pre-headline badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF6B1A]/15 border border-[#FF6B1A]/30 text-[#FF6B1A] text-sm font-semibold mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B1A] animate-pulse" />
          India's Cricket Talent Platform
        </motion.div>

        {/* Main headline */}
        <div className="overflow-hidden mb-4">
          <motion.h1
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="font-heading text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.95] tracking-tight"
          >
            Find Your
          </motion.h1>
        </div>

        <div className="overflow-hidden mb-6">
          <motion.h1
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-heading text-5xl md:text-7xl lg:text-8xl font-black leading-[0.95] tracking-tight"
            style={{ color: "#FF6B1A" }}
          >
            Game.
          </motion.h1>
        </div>

        <div className="overflow-hidden mb-10">
          <motion.h2
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-heading text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.95] tracking-tight"
          >
            Get{" "}
            {mounted && (
              <motion.span
                key={roleIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                style={{ color: currentRole.color }}
              >
                {currentRole.label}
              </motion.span>
            )}
          </motion.h2>
        </div>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="text-lg md:text-xl text-white/50 max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Trovr connects cricket talent across India with scouts, academies, and coaches — powered by AI-verified stats and real performance data.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link
            href="/auth/signup"
            className="group relative inline-flex items-center gap-2 px-8 py-4 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold text-lg rounded-2xl transition-all duration-200 active:scale-[0.98] shadow-lg shadow-[#FF6B1A]/20"
          >
            Start for Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/auth/signin"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-medium text-lg rounded-2xl transition-all duration-200"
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
          {ROLES.map((role, i) => (
            <Link
              key={role.label}
              href={role.href}
              className="flex items-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors group"
            >
              <span
                className="w-1.5 h-1.5 rounded-full transition-transform group-hover:scale-125"
                style={{ backgroundColor: role.color }}
              />
              For {role.label}
            </Link>
          ))}
        </motion.div>
      </motion.div>

      {/* Bottom stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.4 }}
        className="absolute bottom-8 left-0 right-0 z-10 flex items-center justify-center"
      >
        <div className="flex items-center gap-8 px-8 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm">
          {STATS.map((stat, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[#FF6B1A]">{stat.icon}</span>
              <div className="hidden sm:block">
                <span className="text-white text-xs font-bold">{stat.value} </span>
                <span className="text-white/40 text-xs">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center pt-1.5"
        >
          <div className="w-1 h-2 rounded-full bg-white/30" />
        </motion.div>
      </motion.div>
    </section>
  );
}