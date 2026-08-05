import React from "react";
import { AsciiVideoBackground } from "@/components/AsciiVideoBackground";
import { StorySection } from "@/components/StorySection";
import { InteractiveTerminal } from "@/components/InteractiveTerminal";
import { PROFILE_DATA } from "@/data/profile";
import { Sparkles, Terminal, Award, Compass, ExternalLink, Gamepad2, Github, Linkedin, Mail, Cpu, Database, Server } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="w-full space-y-16 pb-20">
      {/* Hero Section with Vibrant ASCII Video Matrix Background */}
      <AsciiVideoBackground videoSrc="/assets/video/12354535.mp4">
        {/* Seamless Hero Container - Minimalist ASCII Hero */}
        <div className="max-w-4xl mx-auto text-center space-y-6">
          
          {/* Giant ASCII Art Banner: TRAN TIEN DAT */}
          <div className="font-mono text-[10px] sm:text-[13px] md:text-[15px] font-extrabold leading-none select-none overflow-x-auto whitespace-pre text-center my-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-pink-400 to-emerald-300 drop-shadow-[0_0_20px_rgba(6,182,212,0.9)]">
{`
  ████████╗██████╗  █████╗ ███╗   ██╗    ████████╗██╗███████╗███╗   ██╗    ██████╗  █████╗ ████████╗
  ╚══██╔══╝██╔══██╗██╔══██╗████╗  ██║    ╚══██╔══╝██║██╔════╝████╗  ██║    ██╔══██╗██╔══██╗╚══██╔══╝
     ██║   ██████╔╝███████║██╔██╗ ██║       ██║   ██║█████╗  ██╔██╗ ██║    ██║  ██║███████║   ██║   
     ██║   ██╔══██╗██╔══██║██║╚██╗██║       ██║   ██║██╔══╝  ██║╚██╗██║    ██║  ██║██╔══██║   ██║   
     ██║   ██║  ██║██║  ██║██║ ╚████║       ██║   ██║███████╗██║ ╚████║    ██████╔╝██║  ██║   ██║   
     ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝       ╚═╝   ╚═╝╚══════╝╚═╝  ╚═══╝    ╚═════╝ ╚═╝  ╚═╝   ╚═╝   
`}
          </div>

          {/* Role Badge: AI ENGINEER & DATA SCIENTIST */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-cyan-950/80 border border-cyan-400 text-cyan-300 font-mono text-xs md:text-sm font-extrabold tracking-wider shadow-[0_0_25px_rgba(6,182,212,0.6)] backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
              <span>AI ENGINEER & DATA SCIENTIST</span>
            </div>
          </div>

          {/* Floating Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-xs pt-4">
            <a
              href="#journey"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-105 transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>EXPLORE MY JOURNEY</span>
            </a>
            <Link
              href="/arcade"
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-105 transition-all"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>TERMINAL SNAKE GAME</span>
            </Link>
            <a
              href={PROFILE_DATA.projects[0].liveDemo}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-purple-950/80 border border-purple-400 text-purple-200 font-bold hover:bg-purple-900/90 transition-all backdrop-blur-sm shadow-[0_0_15px_rgba(168,85,247,0.3)]"
            >
              <span>LIVE DEMO: READQUES</span>
              <ExternalLink className="w-3.5 h-3.5 text-purple-300" />
            </a>
          </div>

          {/* Quick Badges & Social Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono pt-4 text-gray-200">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyber-bg/90 border border-amber-400/60 text-amber-300 font-bold backdrop-blur-sm">
              <Award className="w-4 h-4 text-amber-400" />
              <span>HCMUS GPA: 3.5 / 4.0</span>
            </div>
            <a
              href={PROFILE_DATA.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-bg/90 border border-cyber-border hover:text-cyan-400 hover:border-cyan-400 transition-colors backdrop-blur-sm"
            >
              <Github className="w-4 h-4 text-cyan-400" />
              <span>github.com/Likelipop</span>
            </a>
            <a
              href={PROFILE_DATA.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-bg/90 border border-cyber-border hover:text-purple-400 hover:border-purple-400 transition-colors backdrop-blur-sm"
            >
              <Linkedin className="w-4 h-4 text-purple-400" />
              <span>dat-tran-5aa0613ab</span>
            </a>
            <a
              href={`mailto:${PROFILE_DATA.email}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-bg/90 border border-cyber-border hover:text-emerald-400 hover:border-emerald-400 transition-colors backdrop-blur-sm"
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>verylikelipop@gmail.com</span>
            </a>
          </div>
        </div>
      </AsciiVideoBackground>

      {/* Data-to-AI My Journey Section */}
      <StorySection />

      {/* Interactive Terminal Section */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-2">
            <Terminal className="w-3.5 h-3.5" />
            <span>INTERACTIVE COMMAND LINE</span>
          </div>
          <h3 className="text-2xl font-bold text-white font-mono">Explore via Terminal Commands</h3>
        </div>
        <InteractiveTerminal />
      </section>

      {/* Skills Matrix Section */}
      <section className="px-4 md:px-8 max-w-6xl mx-auto py-8">
        <div className="text-center mb-10">
          <h3 className="text-2xl font-bold font-mono text-white mb-2">Tech Stack & Infrastructure</h3>
          <p className="text-xs text-gray-400 max-w-lg mx-auto">
            Tools and frameworks powering scalable data engineering, deep learning research, and production AI services.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-mono text-xs">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-all">
            <div className="flex items-center gap-2 mb-4 text-cyan-400 font-bold">
              <Cpu className="w-5 h-5" />
              <span>AI, ML & AGENTS</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFILE_DATA.skills.mlFrameworks.map((sk, i) => (
                <span key={i} className="px-2.5 py-1 rounded bg-cyber-bg border border-cyber-border text-gray-300">
                  {sk}
                </span>
              ))}
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-cyber-card border border-cyber-border hover:border-purple-500/40 transition-all">
            <div className="flex items-center gap-2 mb-4 text-purple-400 font-bold">
              <Database className="w-5 h-5" />
              <span>DATA ENGINEERING & INFRA</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFILE_DATA.skills.dataEngineering.map((sk, i) => (
                <span key={i} className="px-2.5 py-1 rounded bg-cyber-bg border border-cyber-border text-gray-300">
                  {sk}
                </span>
              ))}
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-cyber-card border border-cyber-border hover:border-emerald-500/40 transition-all">
            <div className="flex items-center gap-2 mb-4 text-emerald-400 font-bold">
              <Server className="w-5 h-5" />
              <span>BACKEND & DEVOPS</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFILE_DATA.skills.databases.concat(PROFILE_DATA.skills.devops).map((sk, i) => (
                <span key={i} className="px-2.5 py-1 rounded bg-cyber-bg border border-cyber-border text-gray-300">
                  {sk}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
