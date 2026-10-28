import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "Impact", "sans-serif"],
        body:    ["var(--font-body)", "system-ui", "sans-serif"],
        mono:    ["var(--font-mono)", "Fira Code", "monospace"],
        sans:    ["var(--font-body)", "system-ui", "sans-serif"],
      },
      colors: {
        /* ── Semantic tokens ── */
        background:  "var(--bg-base)",
        foreground:  "var(--text-primary)",
        border:      "var(--border-default)",
        input:       "var(--bg-surface)",
        ring:        "var(--saffron-500)",

        /* shadcn compat */
        card: {
          DEFAULT:    "var(--bg-surface)",
          foreground: "var(--text-primary)",
        },
        popover: {
          DEFAULT:    "var(--bg-elevated)",
          foreground: "var(--text-primary)",
        },
        primary: {
          DEFAULT:    "var(--saffron-500)",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT:    "var(--bg-elevated)",
          foreground: "var(--text-primary)",
        },
        muted: {
          DEFAULT:    "var(--bg-surface)",
          foreground: "var(--text-tertiary)",
        },
        accent: {
          DEFAULT:    "var(--saffron-500)",
          foreground: "#ffffff",
        },
        destructive: {
          DEFAULT:    "var(--red-500)",
          foreground: "#ffffff",
        },

        /* ── Brand palette ── */
        saffron: {
          50:  "#FFF5EB",
          100: "#FDDCB5",
          200: "#FBBC72",
          300: "#F99A35",
          400: "#F47B0A",
          500: "#E86A00",
          600: "#C45700",
          700: "#9A4100",
          800: "#6F2E00",
          900: "#3D1700",
        },
        jade: {
          50:  "#EDFBF4",
          100: "#C6F3DC",
          200: "#8EE6B6",
          300: "#50D48A",
          400: "#23BD66",
          500: "#0DA050",
          600: "#078040",
          700: "#056030",
          800: "#034020",
          900: "#012010",
        },
        gold: {
          300: "#FFE085",
          400: "#FFD040",
          500: "#F5B800",
          600: "#C99500",
          700: "#9A7000",
        },

        /* ── Base surfaces ── */
        void:     "#080A0C",
        base:     "#0C0F12",
        surface:  "#131820",
        elevated: "#1A2030",
        overlay:  "#222B3A",
      },
      borderRadius: {
        sm:   "0.375rem",
        md:   "0.75rem",
        lg:   "1rem",
        xl:   "1.5rem",
        "2xl":"2rem",
        "3xl":"2.5rem",
        full: "9999px",
        DEFAULT: "0.75rem",
      },
      boxShadow: {
        sm:  "0 1px 2px rgba(0,0,0,0.5)",
        md:  "0 4px 16px rgba(0,0,0,0.4)",
        lg:  "0 8px 32px rgba(0,0,0,0.5)",
        xl:  "0 16px 48px rgba(0,0,0,0.6)",
        "glow-saffron": "0 0 40px rgba(232,106,0,0.25)",
        "glow-jade":    "0 0 40px rgba(13,160,80,0.25)",
        "glow-gold":    "0 0 40px rgba(245,184,0,0.30)",
        "glow-blue":    "0 0 40px rgba(59,130,246,0.25)",
      },
      transitionTimingFunction: {
        spring:  "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "in-expo":  "cubic-bezier(0.7, 0, 0.84, 0)",
        "inout":    "cubic-bezier(0.76, 0, 0.24, 1)",
      },
      transitionDuration: {
        fast:   "150ms",
        base:   "250ms",
        slow:   "400ms",
        slower: "600ms",
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "blink":      "blink 1.5s ease-in-out infinite",
        "holo-sweep": "holoSweep 3s ease-in-out infinite",
        "card-glow":  "cardGlow 2s ease-in-out infinite",
        "float":      "float 4s ease-in-out infinite",
      },
      keyframes: {
        blink: {
          "0%,100%": { opacity: "1" },
          "50%":     { opacity: "0.3" },
        },
        holoSweep: {
          "0%":   { transform: "translateX(-100%) translateY(-100%)" },
          "100%": { transform: "translateX(100%) translateY(100%)" },
        },
        cardGlow: {
          "0%,100%": { opacity: "0.6" },
          "50%":     { opacity: "1" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%":     { transform: "translateY(-8px)" },
        },
      },
      backgroundImage: {
        "stadium-void":
          "radial-gradient(ellipse 80% 60% at 50% 60%, rgba(13,160,80,0.06) 0%, transparent 70%), radial-gradient(ellipse 40% 40% at 80% 10%, rgba(232,106,0,0.08) 0%, transparent 60%)",
        "grid-cricket":
          "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
        "card-legendary":
          "linear-gradient(145deg, #2d1f00 0%, #1a1200 40%, #3d2800 100%)",
        "card-epic":
          "linear-gradient(145deg, #1a0d3e 0%, #0d0820 40%, #2a1055 100%)",
        "card-rare":
          "linear-gradient(145deg, #0d1b3e 0%, #0a1228 50%, #1a2a5e 100%)",
        "card-debut":
          "linear-gradient(145deg, #001f0d 0%, #001208 50%, #003018 100%)",
        "card-common":
          "linear-gradient(145deg, #1a2332 0%, #0e1520 50%, #1a2332 100%)",
      },
      backgroundSize: {
        grid: "80px 80px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;