"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, Video, Trophy, ShieldCheck, Filter, Send, Home, Users, Star } from "lucide-react";

type Role = "Players" | "Scouts" | "Academies";

const data = {
  Players: [
    { icon: <UserPlus className="w-6 h-6" />, title: "Create your profile", desc: "Set up your free digital profile in minutes. Add your role, state, and bio." },
    { icon: <Video className="w-6 h-6" />, title: "Upload performance clips", desc: "Upload your best batting, bowling, or fielding footage. Let your game speak." },
    { icon: <Trophy className="w-6 h-6" />, title: "Get discovered", desc: "Get noticed by verified district, state, and IPL scouts actively looking for talent." }
  ],
  Scouts: [
    { icon: <ShieldCheck className="w-6 h-6" />, title: "Get verified", desc: "Sign up and submit your credentials. Verified scouts get direct access to players." },
    { icon: <Filter className="w-6 h-6" />, title: "Precision search", desc: "Filter by bowling speed, batting hand, age, and state to find exact matches." },
    { icon: <Send className="w-6 h-6" />, title: "Shortlist & connect", desc: "Build a pipeline of talent and reach out directly to players or their parents." }
  ],
  Academies: [
    { icon: <Home className="w-6 h-6" />, title: "Create academy profile", desc: "Claim your academy page, list facilities, and get verified by Trovr." },
    { icon: <Users className="w-6 h-6" />, title: "List your roster", desc: "Showcase your current talent pool and let scouts see your success rate." },
    { icon: <Star className="w-6 h-6" />, title: "Attract new talent", desc: "Post trial announcements directly to players in your state." }
  ]
};

export function HowItWorks() {
  const [activeTab, setActiveTab] = useState<Role>("Players");

  return (
    <section id="how-it-works" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-4xl font-bold mb-4">How Trovr Works</h2>
          <p className="text-muted-foreground text-lg">
            A single platform bringing the entire grassroots cricket ecosystem together.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-12">
          <div className="flex p-1 bg-background rounded-xl border border-border shadow-sm">
            {(["Players", "Scouts", "Academies"] as Role[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-6 py-2.5 text-sm font-medium rounded-lg transition-colors z-10 ${
                  activeTab === tab ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary rounded-lg -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                For {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="relative max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
            >
              {/* Steps */}
              <div className="flex flex-col gap-8">
                {data[activeTab].map((step, idx) => (
                  <div key={idx} className="flex gap-5">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center border border-accent/20">
                      {step.icon}
                    </div>
                    <div>
                      <h3 className="font-heading text-xl font-bold mb-2">
                        {idx + 1}. {step.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mockup Mock */}
              <div className="relative aspect-[4/3] rounded-2xl bg-card border border-border shadow-2xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-background to-muted">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
                <div className="p-8 text-center text-muted-foreground font-mono text-sm border border-dashed border-border rounded-lg bg-background/50 backdrop-blur-sm">
                  [ Mockup for {activeTab} Dashboard ]
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
