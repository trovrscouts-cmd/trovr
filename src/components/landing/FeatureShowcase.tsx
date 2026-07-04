"use client";

import { motion } from "framer-motion";
import { Video, BarChart2, Brain, Search, CheckCircle, Users } from "lucide-react";
import { useRef } from "react";

const features = [
  {
    icon: <Video className="w-8 h-8" />,
    title: "Performance Clips",
    desc: "Upload batting, bowling, and fielding footage. Let your game speak."
  },
  {
    icon: <BarChart2 className="w-8 h-8" />,
    title: "Deep Stats Profile",
    desc: "Document every match stat — balls faced, wickets taken, economy rate."
  },
  {
    icon: <Brain className="w-8 h-8" />,
    title: "AI Performance Coach",
    desc: "Get AI-generated insights on your strengths and areas to improve."
  },
  {
    icon: <Search className="w-8 h-8" />,
    title: "Smart Scout Search",
    desc: "Filter by bowling speed, batting style, age, state, and more."
  },
  {
    icon: <CheckCircle className="w-8 h-8" />,
    title: "Verified Academy Badges",
    desc: "Academies are verified. Trust is built in."
  },
  {
    icon: <Users className="w-8 h-8" />,
    title: "Community Network",
    desc: "Connect with cricketers across India. Share, learn, grow."
  }
];

export function FeatureShowcase() {
  const containerRef = useRef(null);

  return (
    <section id="features" className="py-24 overflow-hidden bg-background">
      <div className="container mx-auto px-4 md:px-6 mb-12">
        <h2 className="font-heading text-4xl font-bold mb-4">Everything you need to succeed</h2>
        <p className="text-lg text-muted-foreground max-w-2xl">
          We've built tools specifically for the nuances of Indian cricket, giving you the edge whether you're playing or recruiting.
        </p>
      </div>

      <div ref={containerRef} className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:overflow-x-auto md:pb-8 md:snap-x md:snap-mandatory hide-scrollbar gap-6">
          {features.map((feat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="md:min-w-[320px] md:snap-center flex-1 bg-card border border-border rounded-2xl p-8 hover:border-primary/50 transition-colors group shadow-sm"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                {feat.icon}
              </div>
              <h3 className="font-heading text-xl font-bold mb-3">{feat.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
