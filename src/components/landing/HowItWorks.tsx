"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Video, Trophy, ShieldCheck, Filter, Send, Building2, Users, Star } from "lucide-react";

type Role = "Players" | "Scouts" | "Academies";

const TAB_COLORS: Record<Role, string> = {
  Players:   "var(--jade-500)",
  Scouts:    "var(--role-scout)",
  Academies: "var(--gold-500)",
};

const DATA = {
  Players: [
    { icon: <UserPlus className="w-5 h-5" />, title: "Create your profile", desc: "Set up your free digital profile in minutes. Add your role, state, and bio." },
    { icon: <Video className="w-5 h-5" />, title: "Log stats and upload clips", desc: "Upload scorecards for AI verification, log your match data, and share your best footage." },
    { icon: <Trophy className="w-5 h-5" />, title: "Get discovered", desc: "Rank on the India leaderboard and get noticed by verified district, state, and IPL scouts." },
  ],
  Scouts: [
    { icon: <ShieldCheck className="w-5 h-5" />, title: "Get verified", desc: "Submit your credentials. Verified scouts get direct messaging access to players." },
    { icon: <Filter className="w-5 h-5" />, title: "Precision search", desc: "Filter by bowling speed, batting style, match level, age, and state." },
    { icon: <Send className="w-5 h-5" />, title: "Shortlist and connect", desc: "Build a scouting pipeline and reach out directly to players or their coaches." },
  ],
  Academies: [
    { icon: <Building2 className="w-5 h-5" />, title: "Create your academy page", desc: "Claim your academy, list facilities, and get the Trovr verified badge." },
    { icon: <Users className="w-5 h-5" />, title: "Build your roster", desc: "Showcase your current talent pool and verified players." },
    { icon: <Star className="w-5 h-5" />, title: "Post trial announcements", desc: "Reach players in your state with targeted trial announcements." },
  ],
};

export function HowItWorks() {
  const [tab, setTab] = useState<Role>("Players");
  const color = TAB_COLORS[tab];

  return (
    <section
      id="how-it-works"
      className="w-full py-32 relative overflow-hidden"
      style={{ background: "var(--bg-surface)" }}
    >
      {/* Background glow follows active tab */}
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-[0.06] pointer-events-none transition-all duration-700"
        style={{ background: `radial-gradient(circle, ${color} 0%, transparent 70%)` }}
      />

      <div className="container mx-auto px-4 md:px-6 relative z-10">

        {/* Header */}
        <div className="max-w-2xl mb-14">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-px" style={{ background: "var(--saffron-500)" }} />
            <span className="text-xs font-bold tracking-[0.18em] uppercase font-mono" style={{ color: "var(--saffron-500)" }}>
              How It Works
            </span>
          </div>
          <h2
            className="font-heading"
            style={{ fontSize: "clamp(2.2rem, 5vw, 3.5rem)", color: "var(--text-primary)", lineHeight: "0.95" }}
          >
            ONE PLATFORM.{" "}
            <span style={{ color: "var(--text-disabled)" }}>EVERY ROLE IN CRICKET.</span>
          </h2>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-12 flex-wrap">
          {(["Players", "Scouts", "Academies"] as Role[]).map((t) => {
            const active = tab === t;
            const c = TAB_COLORS[t];
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-200"
                style={{
                  background: active ? c : "rgba(255,255,255,0.04)",
                  color: active ? "#000" : "var(--text-tertiary)",
                  border: `1px solid ${active ? c : "rgba(255,255,255,0.07)"}`,
                }}
              >
                For {t}
              </button>
            );
          })}
        </div>

        {/* Steps */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {DATA[tab].map((step, i) => (
              <div
                key={i}
                className="relative p-7 rounded-2xl group transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.06)";
                }}
              >
                {/* Ghost number */}
                <div
                  className="absolute top-4 right-5 font-heading text-6xl opacity-[0.05] select-none"
                  style={{ color: "var(--text-primary)" }}
                >
                  {i + 1}
                </div>

                {/* Icon */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: `${color}18`, color }}
                >
                  {step.icon}
                </div>

                {/* Label */}
                <div className="text-[10px] font-bold tracking-[0.16em] uppercase mb-2 font-mono" style={{ color }}>
                  Step {i + 1}
                </div>

                <h3 className="font-heading text-xl mb-2" style={{ color: "var(--text-primary)" }}>
                  {step.title.toUpperCase()}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-tertiary)" }}>
                  {step.desc}
                </p>

                {/* Bottom accent on hover */}
                <div
                  className="absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(to right, transparent, ${color}, transparent)` }}
                />
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}