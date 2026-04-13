/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#050811",
        panel: "#0a1628",
        surface: "#0f1f3d",
        border: "#1a3a6e",
        cyan: {
          glow: "#00d4ff",
          bright: "#22e5ff",
          dim: "#0099bb",
        },
        amber: {
          glow: "#ffb800",
          bright: "#ffd04d",
        },
        emerald: {
          glow: "#00ff88",
        },
        crimson: {
          glow: "#ff3366",
        },
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "monospace"],
        mono: ["var(--font-jetbrains)", "monospace"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)",
        "glow-radial": "radial-gradient(ellipse at center, rgba(0,212,255,0.08) 0%, transparent 70%)",
        "hero-gradient": "radial-gradient(ellipse 120% 80% at 50% 0%, rgba(0,212,255,0.12) 0%, transparent 60%)",
      },
      backgroundSize: {
        "grid-size": "40px 40px",
      },
      boxShadow: {
        "cyan-glow": "0 0 20px rgba(0,212,255,0.3), 0 0 60px rgba(0,212,255,0.1)",
        "amber-glow": "0 0 20px rgba(255,184,0,0.3)",
        "panel": "0 4px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.04)",
        "card-hover": "0 8px 40px rgba(0,212,255,0.15), 0 2px 8px rgba(0,0,0,0.4)",
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "scan-line": "scanLine 2s linear infinite",
        "fade-in-up": "fadeInUp 0.5s ease-out forwards",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
      },
      keyframes: {
        scanLine: {
          "0%": { top: "0%" },
          "100%": { top: "100%" },
        },
        fadeInUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0,212,255,0.3)" },
          "50%": { boxShadow: "0 0 30px rgba(0,212,255,0.8)" },
        },
      },
    },
  },
  plugins: [],
};
