"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, Gamepad2, Compass, Code, Mail, Menu, X, Sparkles } from "lucide-react";
import { PROFILE_DATA } from "@/data/profile";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/", icon: Terminal },
    { name: "My Journey", href: "/#journey", icon: Compass },
    { name: "Projects", href: "/#journey", icon: Code },
    { name: "Arcade Games", href: "/arcade", icon: Gamepad2, highlight: true },
  ];

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-cyber-bg/80 border-b border-cyber-border">
      <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 p-0.5 shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:scale-105 transition-all">
            <div className="w-full h-full bg-cyber-bg rounded-[7px] flex items-center justify-center font-mono font-black text-xs text-cyan-400">
              {">_"}
            </div>
          </div>
          <div className="font-mono">
            <span className="font-bold text-white text-sm tracking-tight">{PROFILE_DATA.name}</span>
            <span className="text-xs text-cyan-400 block font-normal text-[10px]">AI & Data Engineer</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 font-mono text-xs">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                  link.highlight
                    ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 hover:scale-105"
                    : isActive
                    ? "text-cyan-400 bg-cyan-500/10 border border-cyan-500/30"
                    : "text-gray-300 hover:text-white hover:bg-cyber-card"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.name}</span>
                {link.highlight && <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />}
              </Link>
            );
          })}
        </nav>

        {/* CTA Contact Button */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={`mailto:${PROFILE_DATA.email}`}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold transition-all hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>CONTACT</span>
          </a>
        </div>

        {/* Mobile Toggle Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg bg-cyber-card border border-cyber-border text-gray-300"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Nav Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-cyber-card border-b border-cyber-border px-4 py-4 space-y-2 font-mono text-xs">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 p-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-cyber-bg"
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
