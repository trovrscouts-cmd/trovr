"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { EyeOff, MapPinOff, SearchX, CheckCircle2 } from "lucide-react";

const PROBLEMS = [
  { icon: <EyeOff className="w-5 h-5" />, stat: "60%", label: "of IPL academy rejections cite lack of exposure as the primary reason." },
  { icon: <MapPinOff className="w-5 h-5" />, stat: "8%", label: "of district-level cricketers have any searchable digital profile." },
  { icon: <SearchX className="w-5 h-5" />, stat: "10,000+", label: "scouts actively searching for talent with no central discovery platform." },
];

const SOLUTIONS = [
  "AI-verified match scorecards — no fake stats",
  "Performance clips directly on your profile",
  "Trovr IQ Score ranked across India",
  "Direct messaging with verified scouts",
  "Academy verification badges",
  "Trial announcements from real clubs",
];

export function ProblemSolution() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="w-full py-32 relative overflow-hidden" style={{ background: "var(--bg-void)" }} ref={ref}>
      {/* Left glow */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[480px] h-[480px] opacity-[0.08] pointer-events-none"
        style={{ background: "radial-gradient(circle, var(--saffron-500) 0%, transparent 70%)" }}
      />

      <div className="container mx-auto px-4 md:px-6 relative z-10">

        {/* Section tag */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-8 h-px" style={{ background: "var(--saffron-500)" }} />
          <span className="text-xs font-bold tracking-[0.18em] uppercase font-mono" style={{ color: "var(--saffron-500)" }}>
            The Problem
          </span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">

          {/* Left */}
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="font-heading mb-12"
              style={{
                fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
                color: "var(--text-primary)",
                lineHeight: "0.95",
              }}
            >
              TALENT IS EVERYWHERE.{" "}
              <span style={{ color: "var(--text-disabled)" }}>VISIBILITY ISN'T.</span>
            </motion.h2>

            <div className="flex flex-col gap-4">
              {PROBLEMS.map((p, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -24 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.18 + i * 0.1 }}
                  className="flex items-start gap-5 p-5 rounded-2xl group transition-colors"
                  style={{
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(232,106,0,0.18)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.05)";
                  }}
                >
                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(232,106,0,0.10)", color: "var(--saffron-400)" }}
                  >
                    {p.icon}
                  </div>
                  <div>
                    <div className="font-heading text-4xl mb-1" style={{ color: "var(--text-primary)" }}>
                      {p.stat}
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                      {p.label}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="flex items-center gap-3 mb-5"
            >
              <div className="w-8 h-px" style={{ background: "var(--jade-500)" }} />
              <span className="text-xs font-bold tracking-[0.18em] uppercase font-mono" style={{ color: "var(--jade-500)" }}>
                The Solution
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.33 }}
              className="font-heading mb-10"
              style={{
                fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
                color: "var(--text-primary)",
                lineHeight: "0.95",
              }}
            >
              ONE PLATFORM.{" "}
              <span style={{ color: "var(--jade-400)" }}>EVERY PART OF INDIAN CRICKET.</span>
            </motion.h2>

            <div className="flex flex-col">
              {SOLUTIONS.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 24 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.42 + i * 0.07 }}
                  className="flex items-center gap-3 py-3.5"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: "var(--jade-500)" }} />
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{s}</span>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={inView ? { opacity: 1, scaleX: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.9 }}
              className="mt-10 h-px origin-left"
              style={{ background: "linear-gradient(to right, var(--jade-500), transparent)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}