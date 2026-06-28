"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Activity, Zap } from "lucide-react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

export function Hero() {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  return (
    <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#0A1F0E] to-[#0D2B12] pt-20">
      
      {/* 3D Cricket Ground Background */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center perspective-[1000px]">
        {/* Outfield & Boundary */}
        <div className="relative w-[120%] h-[150%] sm:w-[100%] sm:h-[120%] rounded-[50%] border-2 border-dashed border-white/10 rotate-x-[60deg] translate-y-20 flex items-center justify-center bg-[#0F2914] shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]">
          {/* 30-yard circle equivalent */}
          <div className="absolute w-[60%] h-[60%] rounded-[50%] border border-white/5 flex items-center justify-center">
            {/* The Pitch */}
            <div className="w-[12%] h-[40%] bg-[#1A3D1F] border border-white/10 rounded-sm relative shadow-inner">
              {/* Crease lines */}
              <div className="absolute top-[10%] left-0 w-full h-[1px] bg-white/20"></div>
              <div className="absolute top-[15%] left-[20%] w-[60%] h-[1px] bg-white/20"></div>
              <div className="absolute bottom-[10%] left-0 w-full h-[1px] bg-white/20"></div>
              <div className="absolute bottom-[15%] left-[20%] w-[60%] h-[1px] bg-white/20"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Atmospheric Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-[#1A5C38] opacity-30 blur-[120px] rounded-full pointer-events-none z-0"></div>

      {/* Particles */}
      {init && (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-50">
          <Particles
            id="tsparticles"
            options={{
              fpsLimit: 60,
              particles: {
                color: { value: "#ffffff" },
                move: {
                  direction: "top",
                  enable: true,
                  outModes: { default: "out" },
                  random: true,
                  speed: 0.3,
                  straight: false,
                },
                number: {
                  density: { enable: true, width: 800 },
                  value: 40,
                },
                opacity: {
                  value: { min: 0.1, max: 0.5 },
                  animation: { enable: true, speed: 1, sync: false },
                },
                size: { value: { min: 1, max: 2 } },
              },
              detectRetina: true,
            }}
          />
        </div>
      )}

      {/* Floating Stat Card (Desktop only) */}
      <motion.div
        className="hidden lg:flex absolute top-32 right-[10%] z-20 w-64 bg-background/10 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-2xl flex-col gap-3"
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-muted overflow-hidden border-2 border-primary">
            <img src="https://images.unsplash.com/photo-1593341646782-e0b495cff86d?w=200&h=200&fit=crop" alt="Player" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-heading font-semibold text-foreground text-sm">Arjun T.</span>
              <BadgeCheck className="w-4 h-4 text-success" />
            </div>
            <span className="text-xs text-muted-foreground">Fast Bowler</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="bg-background/40 rounded-lg p-2 text-center border border-white/5">
            <div className="text-[10px] text-muted-foreground uppercase flex items-center justify-center gap-1">
              <Zap className="w-3 h-3 text-accent" /> Speed
            </div>
            <div className="font-mono font-bold text-accent">138 kph</div>
          </div>
          <div className="bg-background/40 rounded-lg p-2 text-center border border-white/5">
            <div className="text-[10px] text-muted-foreground uppercase flex items-center justify-center gap-1">
              <Activity className="w-3 h-3 text-secondary" /> Econ
            </div>
            <div className="font-mono font-bold text-secondary">6.2</div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="container relative z-10 px-4 md:px-6 flex flex-col items-center text-center mt-10">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-[96px] font-bold text-white tracking-tight uppercase leading-[1.1] max-w-5xl"
        >
          Your game deserves to be seen.
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-[#F0EDE8]/80 max-w-2xl mx-auto leading-relaxed"
        >
          India's first platform built for cricketers who are serious — from any district, any ground. Build your profile, get discovered by scouts, and connect with academies that can change your career.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <Link href="/auth/signup?role=player" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto px-8 py-4 bg-accent hover:bg-accent/90 text-[#1A1A1A] font-bold rounded-lg transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-accent/20">
              Create My Profile — Free
            </button>
          </Link>
          <Link href="/auth/signup?role=scout" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white/20 hover:bg-white/10 text-white font-semibold rounded-lg transition-all hover:border-white/40">
              I'm a Recruiter / Academy
            </button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-16 flex items-center justify-center gap-2 text-sm text-[#F0EDE8]/60 font-mono"
        >
          <span>Trusted by <span className="text-white font-bold">340+</span> academies</span>
          <span>·</span>
          <span><span className="text-white font-bold">12,000+</span> cricketers</span>
          <span>·</span>
          <span>Scouts from <span className="text-white font-bold">6</span> IPL franchises</span>
        </motion.div>
      </div>

      {/* Grain Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] z-50 mix-blend-overlay"></div>
    </section>
  );
}
