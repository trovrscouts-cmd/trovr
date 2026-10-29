"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Video, BarChart2, Brain, Search, ShieldCheck, Trophy } from "lucide-react";

const FEATURES = [
  { icon: <Video className="w-6 h-6" />,       title: "Performance Clips",    desc: "Upload batting, bowling, and fielding footage. Let your game speak to scouts directly.",                                            color: "var(--saffron-500)", span: "md:col-span-2" },
  { icon: <BarChart2 className="w-6 h-6" />,    title: "AI-Verified Stats",    desc: "Every match stat verified against your uploaded scorecard by Gemini AI.",                                                           color: "var(--jade-500)",    span: "" },
  { icon: <Brain className="w-6 h-6" />,        title: "Trovr IQ Score",       desc: "Performance-based score calculated from verified match data. Normalized by format and match level.",                               color: "var(--gold-500)",    span: "" },
  { icon: <Search className="w-6 h-6" />,       title: "Smart Scout Search",   desc: "Filter by bowling speed, batting style, age, state, and match level.",                                                              color: "var(--role-scout)",  span: "" },
  { icon: <ShieldCheck className="w-6 h-6" />,  title: "Verified Badges",      desc: "Academies and coaches are verified. Players get badges for AI-verified stats and level certificates.",                              color: "var(--jade-500)",    span: "" },
  { icon: <Trophy className="w-6 h-6" />,       title: "India Leaderboard",    desc: "Ranked by role and state. Share your rank and get noticed by scouts browsing top players.",                                         color: "var(--gold-500)",    span: "md:col-span-2" },
];

export function FeatureShowcase() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="features" className="w-full py-32 relative overflow-hidden" style={{ background: "var(--bg-void)" }} ref={ref}>
      <div className="container mx-auto px-4 md:px-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-px" style={{ background: "var(--saffron-500)" }} />
              <span className="text-xs font-bold tracking-[0.18em] uppercase font-mono" style={{ color: "var(--saffron-500)" }}>
                Platform Features
              </span>
            </div>
            <h2
              className="font-heading"
              style={{ fontSize: "clamp(2.2rem, 5vw, 3.5rem)", color: "var(--text-primary)", lineHeight: "0.95" }}
            >
              EVERYTHING YOU NEED{" "}
              <span style={{ color: "var(--text-disabled)" }}>TO GET AHEAD.</span>
            </h2>
          </div>
          <p className="text-sm max-w-xs leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
            Built specifically for the nuances of Indian cricket — Club level to International.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className={`group relative p-7 rounded-2xl overflow-hidden transition-all duration-300 ${f.span}`}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.10)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.05)";
              }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at 25% 25%, ${f.color}0D 0%, transparent 65%)` }}
              />

              {/* Icon */}
              <div
                className="relative w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                style={{ background: `${f.color}14`, color: f.color }}
              >
                {f.icon}
              </div>

              <h3
                className="relative font-heading text-xl mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                {f.title.toUpperCase()}
              </h3>
              <p className="relative text-sm leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                {f.desc}
              </p>

              {/* Corner accent */}
              <div
                className="absolute bottom-0 left-0 w-14 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: f.color }}
              />
              <div
                className="absolute bottom-0 left-0 w-px h-14 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: f.color }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}