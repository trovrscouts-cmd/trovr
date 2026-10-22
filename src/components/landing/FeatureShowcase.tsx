"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Video, BarChart2, Brain, Search, CheckCircle, Users, Zap, Trophy } from "lucide-react";

const FEATURES = [
  {
    icon: <Video className="w-6 h-6" />,
    title: "Performance Clips",
    desc: "Upload batting, bowling, and fielding footage. Let your game speak to scouts directly.",
    color: "#FF6B1A",
    span: "md:col-span-2",
  },
  {
    icon: <BarChart2 className="w-6 h-6" />,
    title: "AI-Verified Stats",
    desc: "Every match stat verified against your uploaded scorecard by Gemini AI.",
    color: "#22C55E",
    span: "",
  },
  {
    icon: <Brain className="w-6 h-6" />,
    title: "Trovr IQ Score",
    desc: "A performance-based score calculated from your verified match data. Normalized by format and match level.",
    color: "#F5C842",
    span: "",
  },
  {
    icon: <Search className="w-6 h-6" />,
    title: "Smart Scout Search",
    desc: "Filter by bowling speed, batting style, age, state, match level and more.",
    color: "#378ADD",
    span: "",
  },
  {
    icon: <CheckCircle className="w-6 h-6" />,
    title: "Verified Badges",
    desc: "Academies and coaches are verified. Players get badges for AI-verified stats and level proofs.",
    color: "#22C55E",
    span: "",
  },
  {
    icon: <Trophy className="w-6 h-6" />,
    title: "India Leaderboard",
    desc: "Ranked by role and state. Share your position and get noticed by scouts browsing the top players.",
    color: "#F5C842",
    span: "md:col-span-2",
  },
];

export function FeatureShowcase() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="features" className="py-32 bg-[#050D07] relative overflow-hidden" ref={ref}>
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-px bg-[#FF6B1A]" />
              <span className="text-[#FF6B1A] text-sm font-bold uppercase tracking-widest">Platform Features</span>
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-black text-white leading-tight">
              Everything you need<br />
              <span className="text-white/30">to get ahead.</span>
            </h2>
          </div>
          <p className="text-white/40 text-sm max-w-xs leading-relaxed">
            Built specifically for the nuances of Indian cricket — from Club level to International.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((feat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className={`group relative p-7 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 overflow-hidden ${feat.span}`}
            >
              {/* Background glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(circle at 30% 30%, ${feat.color}0A 0%, transparent 70%)` }}
              />

              {/* Icon */}
              <div
                className="relative w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                style={{ backgroundColor: `${feat.color}15`, color: feat.color }}
              >
                {feat.icon}
              </div>

              {/* Content */}
              <h3 className="relative font-heading text-lg font-bold text-white mb-2">{feat.title}</h3>
              <p className="relative text-white/40 text-sm leading-relaxed">{feat.desc}</p>

              {/* Corner accent line */}
              <div
                className="absolute bottom-0 left-0 w-16 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: feat.color }}
              />
              <div
                className="absolute bottom-0 left-0 w-px h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: feat.color }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}