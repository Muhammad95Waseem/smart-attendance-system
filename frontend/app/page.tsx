"use client";

import Link from "next/link";
import { Cpu, Scan, Users, ClipboardList, UserPlus, ChevronRight, Zap, Shield, Clock } from "lucide-react";

const FEATURES = [
  { icon: Zap,         title: "Real-Time Recognition", desc: "Sub-second face matching powered by DeepFace neural networks" },
  { icon: Shield,      title: "Secure & Private",      desc: "All processing on-premise. Your biometric data never leaves your server." },
  { icon: Clock,       title: "Auto Logging",          desc: "One-tap attendance with duplicate prevention per day per student." },
];

const PAGES = [
  { href: "/home",       icon: Scan,          label: "Live Attendance",  desc: "Open camera and auto-detect faces" },
  { href: "/students",   icon: Users,         label: "Student Roster",   desc: "Browse all registered students" },
  { href: "/attendance", icon: ClipboardList, label: "History Logs",     desc: "Filter and export attendance records" },
  { href: "/register",   icon: UserPlus,      label: "Register Student", desc: "Enrol a new face into the system" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-void bg-grid overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center">
        {/* Radial glow */}
        <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />

        {/* Animated orb */}
        <div className="relative mb-10">
          <div className="w-24 h-24 border border-cyan-glow/30 flex items-center justify-center animate-glow">
            <div className="w-16 h-16 border border-cyan-glow/60 flex items-center justify-center">
              <Cpu size={32} className="text-cyan-glow" />
            </div>
          </div>
          {/* Orbiting ring */}
          <div className="absolute inset-0 -m-4 rounded-full border border-cyan-glow/10 animate-spin" style={{ animationDuration: "8s" }} />
        </div>

        {/* Headline */}
        <div className="animate-fade-in">
          <p className="text-xs font-mono text-cyan-glow/70 uppercase tracking-[0.4em] mb-4">
            Next-Gen Biometric Platform
          </p>
          <h1 className="font-display text-5xl md:text-7xl font-bold leading-none mb-6">
            <span className="text-glow-cyan text-cyan-glow">AI Smart</span>
            <br />
            <span className="text-text-primary">Attendance</span>
            <br />
            <span className="text-surface text-stroke-white" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)" }}>System</span>
          </h1>
          <p className="max-w-xl mx-auto text-sm font-body text-text-secondary leading-relaxed mb-10">
            Contactless, real-time face recognition that logs attendance automatically.
            Register once — detected forever.
          </p>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: "0.15s" }}>
          <Link href="/home" className="btn-primary flex items-center gap-2 justify-center">
            <Scan size={14} />
            Start Attendance
          </Link>
          <Link href="/register" className="flex items-center gap-2 justify-center px-8 py-4 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-cyan-glow hover:border-cyan-glow/40 transition-all duration-200">
            Register Student
            <ChevronRight size={12} />
          </Link>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <span className="text-[10px] font-mono uppercase tracking-widest text-text-muted">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-cyan-glow/40 to-transparent" />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 border-t border-border/30">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] text-center mb-3">Core Capabilities</p>
          <h2 className="font-display text-2xl font-bold text-center text-text-primary mb-12 text-glow-cyan">
            Why AttendAI
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className="panel-card p-6 hover:border-cyan-glow/30 transition-all duration-300 group animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-10 h-10 border border-cyan-glow/30 flex items-center justify-center mb-4 group-hover:border-cyan-glow/70 transition-colors">
                  <Icon size={18} className="text-cyan-glow" />
                </div>
                <h3 className="font-display text-sm font-semibold text-text-primary mb-2 uppercase tracking-wider">{title}</h3>
                <p className="text-xs font-body text-text-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="py-24 px-6 border-t border-border/30">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] text-center mb-3">Navigation</p>
          <h2 className="font-display text-2xl font-bold text-center text-text-primary mb-12">
            Jump Right In
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PAGES.map(({ href, icon: Icon, label, desc }, i) => (
              <Link
                key={href}
                href={href}
                className="panel-card p-5 flex flex-col gap-3 hover:border-cyan-glow/40 hover:shadow-card-hover transition-all duration-300 group animate-fade-in"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <Icon size={20} className="text-cyan-glow/70 group-hover:text-cyan-glow transition-colors" />
                <div>
                  <p className="text-xs font-mono font-semibold text-text-primary uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-xs font-body text-text-muted leading-relaxed">{desc}</p>
                </div>
                <ChevronRight size={12} className="text-cyan-glow/40 group-hover:text-cyan-glow group-hover:translate-x-1 transition-all mt-auto" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest">AttendAI © 2025</span>
          <span className="text-xs font-mono text-text-muted">Powered by DeepFace + Next.js</span>
        </div>
      </footer>
    </div>
  );
}
