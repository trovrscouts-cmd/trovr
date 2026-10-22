"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { MapPinOff, EyeOff, SearchX, TrendingDown, CheckCircle } from "lucide-react";

const PROBLEMS = [
  {
    icon: <EyeOff className="w-5 h-5" />,
    stat: "60%",
    label: "of IPL academy rejections cite lack of exposure as the primary reason.",
  },
  {
    icon: <MapPinOff className="w-5 h-5" />,
    stat: "8%",
    label: "of district-level cricketers have any searchable digital profile.",
  },
  {
    icon: <SearchX className="w-5 h-5" />,
    stat: "10,000+",
    label: "verified scouts actively searching for talent with no central platform.",
  },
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
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-32 bg-[#050D07] relative overflow-hidden" ref={ref}>
      {/* Background accent */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-10"
          style={{ background: "radial-gradient(circle, rgba(255,107,26,0.4) 0%, transparent 70%)" }}
        />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">

        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-2 mb-6"
        >
          <div className="w-8 h-px bg-[#FF6B1A]" />
          <span className="text-[#FF6B1A] text-sm font-bold uppercase tracking-widest">The Problem</span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">

          {/* Left — headline + stat cards */}
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-heading text-4xl md:text-5xl font-black text-white leading-tight mb-12"
            >
              Talent is everywhere.{" "}
              <span className="text-white/30">Visibility isn't.</span>
            </motion.h2>

            <div className="flex flex-col gap-5">
              {PROBLEMS.map((p, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.12 }}
                  className="flex items-start gap-5 p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-[#FF6B1A]/20 transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#FF6B1A]/10 flex items-center justify-center text-[#FF6B1A]">
                    {p.icon}
                  </div>
                  <div>
                    <div className="font-heading text-3xl font-black text-white mb-1">{p.stat}</div>
                    <p className="text-white/40 text-sm leading-relaxed">{p.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right — solution */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex items-center gap-2 mb-6"
            >
              <div className="w-8 h-px bg-[#22C55E]" />
              <span className="text-[#22C55E] text-sm font-bold uppercase tracking-widest">The Solution</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="font-heading text-4xl md:text-5xl font-black text-white leading-tight mb-10"
            >
              One platform.{" "}
              <span className="text-[#22C55E]">Every part of Indian cricket.</span>
            </motion.h2>

            <div className="flex flex-col gap-3">
              {SOLUTIONS.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 30 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.45 + i * 0.08 }}
                  className="flex items-center gap-3 py-3 border-b border-white/[0.05]"
                >
                  <CheckCircle className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                  <span className="text-white/70 text-sm">{s}</span>
                </motion.div>
              ))}
            </div>

            {/* Visual accent — pitch rectangle */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={isInView ? { opacity: 1, scaleX: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.9 }}
              className="mt-12 h-px origin-left"
              style={{ background: "linear-gradient(to right, #22C55E, transparent)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}