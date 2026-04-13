"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, Users, ClipboardList, UserPlus, Scan } from "lucide-react";
import { clsx } from "clsx";

const NAV_LINKS = [
  { href: "/home",       label: "Live Feed",  icon: Scan },
  { href: "/students",   label: "Students",   icon: Users },
  { href: "/attendance", label: "Attendance", icon: ClipboardList },
  { href: "/register",   label: "Register",   icon: UserPlus },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-void/90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 border border-cyan-glow flex items-center justify-center animate-glow">
            <Cpu size={16} className="text-cyan-glow" />
          </div>
          <span className="font-display text-xs font-semibold tracking-widest text-cyan-glow uppercase">
            AttendAI
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all duration-200",
                  active
                    ? "text-cyan-glow border-b-2 border-cyan-glow"
                    : "text-text-secondary hover:text-cyan-glow hover:bg-surface/50"
                )}
              >
                <Icon size={14} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-glow animate-pulse" />
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest">Online</span>
        </div>
      </div>
    </header>
  );
}
