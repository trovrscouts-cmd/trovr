"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Video, Trophy, ShieldCheck, Filter, Send, Home, Users, Star } from "lucide-react";

type Role = "Players" | "Scouts" | "Academies";

const data = {
  Players: [
    { icon: <UserPlus className="w-5 h-5" />, title: "Create your profile", desc: "Set up your free digital profile in minutes. Add your role, state, and bio.", color: "#22C55E" },
    { icon: <Video className="w-5 h-5" />, title: "Upload performance clips", desc: "Upload your best batting, bowling, or fielding footage. Let your game speak.", color: "#22C55E" },
    { icon: <Trophy className="w-5 h-5" />, title: "Get discovered", desc: "Get noticed by verified district, state, and IPL scouts actively looking for talent.", color: "#22C55E" }
  ],
  Scouts: [
    { icon: <ShieldCheck className="w-5 h-5" />, title: "Get verified", desc: "Sign up and submit your credentials. Verified scouts get direct access to players.", color: "#378ADD" },
    { icon: <Filter className="w-5 h-5" />, title: "Precision search", desc: "Filter by bowling speed, batting hand, age, and state to find exact matches.", color: "#378ADD" },
    { icon: <Send className="w-5 h-5" />, title: "Shortlist and connect", desc: "Build a pipeline of talent and reach out directly to players or their coaches.", color: "#378ADD" }
  ],
  Academies: [
    { icon: <Home className="w-5 h-5" />, title: "Create academy profile", desc: "Claim your academy page, list facilities, and get verified by Trovr.", color: "#F5C842" },
    { icon: <Users className="w-5 h-5" />, title: "List your roster", desc: "Showcase your current talent pool and let scouts see your success rate.", color: "#F5C842" },
    { icon: <Star className="w-5 h-5" />, title: "Attract new talent", desc: "Post trial announcements directly to players in your state.", color: "#F5C842" }
  ]
};

const TAB_COLORS: Record<Role, string> = {
  Players: "#22C55E",
  Scouts: "#378ADD",
  Academies: "#F5C842",
};

export function HowItWorks() {
  const [activeTab, setActiveTab] = useState<Role>("Players");
  const color = TAB_COLORS[activeTab];

  return (
    <section id="how-it-works" className="py-32 bg-[#080F09] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-5"
          style={{ background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, transition: "background 0.6s ease" }}
        />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="max-w-2xl mb-16">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-px bg-[#FF6B1A]" />
            <span className="text-[#FF6B1A] text-sm font-bold uppercase tracking-widest">How It Works</span>
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-black text-white leading-tight">
            One platform.<br />
            <span className="text-white/30">Every role in cricket.</span>
          </h2>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-14 flex-wrap">
          {(["Players", "Scouts", "Academies"] as Role[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="relative px-6 py-3 text-sm font-bold rounded-xl transition-colors overflow-hidden"
              style={{
                color: activeTab === tab ? "#000" : "rgba(255,255,255,0.4)",
                backgroundColor: activeTab === tab ? TAB_COLORS[tab] : "rgba(255,255,255,0.04)",
                border: `1px solid ${activeTab === tab ? TAB_COLORS[tab] : "rgba(255,255,255,0.08)"}`,
              }}
            >
              For {tab}
            </button>
          ))}
        </div>

        {/* Steps */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {data[activeTab].map((step, idx) => (
              <div
                key={idx}
                className="relative p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-colors group"
              >
                {/* Step number */}
                <div className="absolute top-5 right-5 font-heading text-5xl font-black opacity-[0.06] text-white select-none">
                  {idx + 1}
                </div>

                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: `${color}18`, color }}
                >
                  {step.icon}
                </div>

                <div
                  className="text-xs font-bold uppercase tracking-widest mb-3"
                  style={{ color }}
                >
                  Step {idx + 1}
                </div>

                <h3 className="font-heading text-lg font-bold text-white mb-3">{step.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{step.desc}</p>

                {/* Bottom border accent */}
                <div
                  className="absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity"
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