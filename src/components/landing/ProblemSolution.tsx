"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { MapPinOff, EyeOff, TrendingDown, SearchX } from "lucide-react";

export function ProblemSolution() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const stats = [
    {
      icon: <EyeOff className="w-6 h-6 text-accent" />,
      stat: "60%",
      text: "of IPL academy rejections cite 'lack of exposure' as the primary reason.",
    },
    {
      icon: <MapPinOff className="w-6 h-6 text-accent" />,
      stat: "8%",
      text: "Only 8% of district-level cricketers have a searchable digital profile.",
    },
    {
      icon: <SearchX className="w-6 h-6 text-accent" />,
      stat: "10,000+",
      text: "verified scouts are actively looking for talent, but don't know where to find it.",
    },
  ];

  return (
    <section className="py-24 bg-background text-foreground" ref={ref}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left: Pain Point */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-semibold w-fit">
              <TrendingDown className="w-4 h-4" /> The Problem
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold leading-tight">
              Talent is everywhere. <br className="hidden md:block" />
              <span className="text-muted-foreground">Visibility isn't.</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
              Every day, thousands of talented cricketers bowl at 140kph or score match-winning centuries in district games. But without a digital presence, those performances fade into memory.
            </p>
            
            {/* Simple Abstract Illustration */}
            <div className="mt-8 relative w-full max-w-sm aspect-video bg-muted rounded-2xl overflow-hidden border border-border">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent"></div>
              {/* Abstract player silhouette */}
              <svg className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-48 text-foreground/10" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C10.9 2 10 2.9 10 4C10 5.1 10.9 6 12 6C13.1 6 14 5.1 14 4C14 2.9 13.1 2 12 2ZM8 22L10.5 13H8V8C8 6.9 8.9 6 10 6H14C15.1 6 16 6.9 16 8V13H13.5L16 22H13.5L12 15L10.5 22H8Z" />
              </svg>
            </div>
          </motion.div>

          {/* Right: Stat Cards */}
          <div className="flex flex-col gap-6">
            {stats.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="p-6 rounded-2xl bg-card border-l-4 border-l-accent shadow-sm flex items-start gap-5 hover:shadow-md transition-shadow"
              >
                <div className="p-3 bg-accent/10 rounded-xl">
                  {item.icon}
                </div>
                <div>
                  <div className="font-heading text-3xl font-bold text-foreground mb-1">
                    {item.stat}
                  </div>
                  <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
