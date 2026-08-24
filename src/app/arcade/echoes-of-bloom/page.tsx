"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Gamepad2,
  Keyboard,
  Heart,
  Zap,
  Compass,
  BookOpen,
  Terminal as TerminalIcon,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Cpu,
  Flame,
  Info,
  MapPin,
} from "lucide-react";
import { EchoesOfBloomGame } from "@/components/EchoesOfBloom/EchoesOfBloomGame";

export default function EchoesOfBloomPage() {
  const [isGuideOpen, setIsGuideOpen] = useState(true);

  const toggleGuide = () => {
    setIsGuideOpen((prev) => !prev);
  };

  const scrollToGuide = () => {
    setIsGuideOpen(true);
    const el = document.getElementById("terminal-manual");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-6">
      {/* Top Breadcrumb Navigation & Game System ID Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyber-border pb-4 font-mono text-xs">
        <Link
          href="/arcade"
          className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Arcade Hub
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-purple-950/60 border border-purple-500/40 text-purple-300 font-mono text-[11px] font-bold tracking-wider flex items-center gap-1.5 shadow-[0_0_10px_rgba(168,85,247,0.2)]">
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span>SYS_ID: #002_ECHOES_OF_BLOOM</span>
          </span>
          <span className="px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 font-mono text-[11px] font-bold tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-cyan-400" />
            <span>WORLD: 300 TILES</span>
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3 h-3 text-emerald-400" />
            <span>AI NLP ENGINE: ONLINE</span>
          </span>
        </div>
      </div>

      {/* Game Title & Cyber Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-card border border-purple-500/30 rounded-2xl p-5 shadow-[0_0_25px_rgba(168,85,247,0.12)]">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Interactive 2D Pixel RPG
            </span>
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
              AI NLP Sentiment Engine
            </span>
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              300-Tile Sanctuary Journey
            </span>
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Sacred Flora &amp; Giant Mode
            </span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">
              Echoes of Bloom
            </span>
          </h1>
          <p className="text-xs md:text-sm text-gray-400 font-sans mt-1 leading-relaxed max-w-3xl">
            Venture across an expansive 300-tile forest from Center Glade (Tile 150) to the twin Exit Portals (Tiles 0 &amp; 300) with a calm, mindful <strong>1,000 HP baseline pool</strong>. Cultivate sacred flora with randomized seed blessings, watch spoken affirmations float as ethereal whispers, and trigger the <strong>Grand Daylight Victory Transformation</strong>!
          </p>
        </div>

        {/* Action Button: Jump to Manual */}
        <div className="flex items-center gap-2 self-start md:self-center">
          <button
            onClick={scrollToGuide}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:scale-105 active:scale-95 cursor-pointer"
          >
            <TerminalIcon className="w-4 h-4 text-purple-400" />
            <span>man echoes-of-bloom</span>
          </button>
        </div>
      </div>

      {/* Main Game Screen Component */}
      <div className="relative">
        <EchoesOfBloomGame />
      </div>

      {/* Mechanics & Quick Reference Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-4 rounded-xl bg-cyber-card border border-cyber-border hover:border-emerald-500/40 transition-colors space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <Keyboard className="w-4 h-4" />
            <span>Mindful Affirmations &amp; Whispers</span>
          </div>
          <p className="text-gray-400 font-sans leading-relaxed text-[13px]">
            Enjoy a calm <strong className="text-emerald-400">1,000 HP pool</strong> to mindfully type genuine positive thoughts. Spoken affirmations are remembered and float into the sky as <strong className="text-white">ethereal whispers</strong> when near plants!
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyber-card border border-cyber-border hover:border-amber-500/40 transition-colors space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <Sparkles className="w-4 h-4" />
            <span>Random Seeds &amp; Sacred Flora</span>
          </div>
          <p className="text-gray-400 font-sans leading-relaxed text-[13px]">
            Planting assigns <strong className="text-white">random celestial seeds</strong>: 🌼 <strong className="text-amber-300">Dandelions</strong> disperse 3 seeds, 🌳 <strong className="text-teal-300">Ancient Oaks</strong> purify 3-tile zones, and 🍊 <strong className="text-orange-400">Orange Trees</strong> activate Giant Mode!
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-colors space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <Compass className="w-4 h-4" />
            <span>300 Tiles &amp; Daylight Victory</span>
          </div>
          <p className="text-gray-400 font-sans leading-relaxed text-[13px]">
            Spawn at <strong className="text-white">Center Glade (150)</strong>. Reaching <strong className="text-cyan-300">Portal 0</strong> or <strong className="text-cyan-300">Portal 300</strong> purifies the entire 300-tile world in a <strong className="text-emerald-300">Grand Daylight Transformation</strong>!
          </p>
        </div>
      </div>

      {/* Integrated Collapsible Retro Terminal Guide / Man-Page */}
      <div
        id="terminal-manual"
        className="rounded-2xl bg-cyber-bg border border-purple-500/30 overflow-hidden shadow-[0_0_30px_rgba(168,85,247,0.1)] transition-all font-mono"
      >
        {/* Terminal Window Header Bar */}
        <div
          onClick={toggleGuide}
          className="flex items-center justify-between px-4 py-3 bg-cyber-card border-b border-cyber-border cursor-pointer select-none hover:bg-slate-800/60 transition-colors"
        >
          <div className="flex items-center gap-3">
            {/* Terminal Window Dots */}
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-400" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-400" />
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-gray-200">
              <TerminalIcon className="w-4 h-4 text-emerald-400" />
              <span className="text-cyan-400">manual://</span>
              <span>echoes-of-bloom.6</span>
              <span className="text-[10px] text-gray-500 uppercase px-1.5 py-0.5 rounded bg-gray-800 border border-gray-700">
                UNIX MAN-PAGE &bull; 300-TILE EXPANSION
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="hidden sm:inline font-mono text-[11px] text-purple-300">
              {isGuideOpen ? "[ - COLLAPSE MANUAL ]" : "[ + EXPAND MANUAL ]"}
            </span>
            {isGuideOpen ? (
              <ChevronUp className="w-4 h-4 text-purple-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-purple-400" />
            )}
          </div>
        </div>

        {/* Collapsible Terminal Man-Page Body */}
        {isGuideOpen && (
          <div className="p-6 text-xs text-gray-300 space-y-6 font-mono leading-relaxed bg-[#0b0f19] border-t border-cyber-border/40">
            {/* UNIX Man Header */}
            <div className="flex justify-between border-b border-gray-800 pb-2 text-gray-500 text-[11px]">
              <span>ECHOES-OF-BLOOM(6)</span>
              <span>Arcade Games &amp; NLP Simulations</span>
              <span>ECHOES-OF-BLOOM(6)</span>
            </div>

            {/* NAME */}
            <div className="space-y-1">
              <div className="font-bold text-emerald-400 tracking-wider">NAME</div>
              <div className="pl-4 text-gray-200">
                <strong>echoes-of-bloom</strong> &mdash; An expansive 300-tile mindful 2D pixel RPG powered by real-time semantic sentiment NLP, ethereal whispers, and sacred flora cultivation
              </div>
            </div>

            {/* SYNOPSIS */}
            <div className="space-y-1">
              <div className="font-bold text-emerald-400 tracking-wider">SYNOPSIS</div>
              <div className="pl-4 font-mono text-cyan-300">
                echoes-of-bloom [--player=princess] [--hp=1000] [--tiles=300] [--vitality-target=10-30] [--super-positive=+24pts] [--standard-positive=+8pts] [--anti-spam-decay=1pt/30s] [--flora=standard,dandelion,oak,orange] [--whispers=ethereal-sky] [--victory=daylight-transformation] [--nlp-sentiment=multilingual-v2]
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-1.5">
              <div className="font-bold text-emerald-400 tracking-wider">DESCRIPTION</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <p>
                  The princess awakens stranded at the <strong>Center Glade (Tile 150)</strong> in the heart of a massive <strong>300-tile twilight void forest</strong> corrupted by despair and toxic miasma. Equipped with a generous <strong>1,000 HP baseline pool</strong>, the journey offers a calm, mindful space allowing players ample time to contemplate and type genuine positive thoughts without feeling rushed.
                </p>
                <p>
                  Guided by her inner voice and a pouch of celestial seeds, planting assigns a <strong>random seed species</strong> (Standard Sprout, Dandelion, Ancient Oak, or Orange Tree) upon sowing. Each seed requires between <strong>10 and 30 Plant Vitality Points</strong> to achieve full botanical bloom, nurtured by multi-tiered semantic affirmations (<strong>Super Positive +24 Pts</strong> vs <strong>Standard Positive +8 Pts</strong>) governed by an <strong>Anti-Spam Frequency Decay Function (30-second rolling reset window)</strong>.
                </p>
                <p>
                  <strong>Spoken Affirmation Memory &amp; Ethereal Whispers:</strong> Every positive word transmitted to a plant is stored inside its botanical essence. Whenever the princess approaches a cultivated plant, its stored affirmations gently rise into the sky as luminous, <em>ethereal whispers</em>.
                </p>
                <p>
                  <strong>Grand Daylight Victory Transformation:</strong> Reaching either the West Portal (Tile 0) or the East Portal (Tile 300) purifies the entire 300-tile world simultaneously, transforming the dark twilight forest into a glorious, sunlit paradise of eternal blooming meadows.
                </p>
              </div>
            </div>

            {/* VITALITY & MINDFUL PACING (1,000 HP POOL) */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">VITALITY &amp; MINDFUL PACING (1,000 HP BASELINE)</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <div className="p-3 rounded bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                  <div className="text-emerald-300 font-bold flex items-center gap-1.5 text-[11px]">
                    <Heart className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                    <span>Mindful Health Reservoir (1,000 HP)</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    Unlike fast-paced survival games with punishing timers, <em>Echoes of Bloom</em> provides a serene <strong className="text-emerald-300">1,000 HP baseline pool</strong>. This substantial buffer guarantees calm, unhurried time to reflect, meditate, and compose authentic affirmations of courage, hope, and gratitude.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-black/40 border border-gray-800">
                    <span className="text-gray-400">Void Soil Miasma:</span>
                    <span className="text-rose-400 font-bold ml-1">-8 HP/s</span>
                  </div>
                  <div className="p-2 rounded bg-black/40 border border-gray-800">
                    <span className="text-gray-400">Deep Swamp Sludge:</span>
                    <span className="text-rose-400 font-bold ml-1">-15 HP/s</span>
                  </div>
                  <div className="p-2 rounded bg-black/40 border border-gray-800">
                    <span className="text-emerald-400 font-bold">Safe Meadow Grass:</span>
                    <span className="text-emerald-400 font-bold ml-1">+2.5 HP/s regen</span>
                  </div>
                </div>
              </div>
            </div>

            {/* PLANT VITALITY POINTS SYSTEM (10 TO 30 PTS) */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">PLANT VITALITY POINTS SYSTEM (10 TO 30 PTS)</div>
              <div className="pl-4 space-y-3 text-gray-300">
                <p className="text-[11px] leading-relaxed">
                  Sacred flora flourish through emotional resonance rather than physical force. Each planted seed requires an accumulation of <strong className="text-emerald-300">10 to 30 Plant Vitality Points</strong> to progress through developmental stages (Seed &rarr; Sprout &rarr; Bud &rarr; Full Bloom) and trigger unique botanical powers.
                </p>

                {/* Grid of Scoring Tiers & Anti-Spam */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                  {/* Super Positive (+24 Pts) */}
                  <div className="p-3 rounded bg-purple-950/30 border border-purple-500/40 space-y-1.5 shadow-[0_0_12px_rgba(168,85,247,0.15)]">
                    <div className="text-purple-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      <span>Super Positive (+24 Pts)</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-[11px]">
                      Awarded for profound, poetic, or multi-keyword affirmations with strong emotional depth and semantic vector resonance (&ge; 0.75 score). Grants a monumental <strong className="text-purple-300">+24 Vitality Points</strong>, capable of blooming most plants in 1&ndash;2 heartfelt phrases!
                    </p>
                  </div>

                  {/* Standard Positive (+8 Pts) */}
                  <div className="p-3 rounded bg-emerald-950/30 border border-emerald-500/40 space-y-1.5 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
                    <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                      <span>Standard Positive (+8 Pts)</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-[11px]">
                      Awarded for everyday sincere words of gratitude, courage, warmth, and hope (&ge; 0.18 score). Bestows <strong className="text-emerald-300">+8 Vitality Points</strong>, steadily nurturing the plant through steady sprout and budding stages.
                    </p>
                  </div>

                  {/* Anti-Spam Decay (+1 Pt & 30s Window) */}
                  <div className="p-3 rounded bg-amber-950/30 border border-amber-500/40 space-y-1.5 shadow-[0_0_12px_rgba(245,158,11,0.15)]">
                    <div className="text-amber-300 font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Anti-Spam Decay (30s Window)</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-[11px]">
                      Rapid button-mashing or repeated identical inputs activate the <strong className="text-amber-300">Frequency Decay Function</strong>, reducing gain to <strong className="text-rose-400">+1 Point</strong>. Pausing or speaking varied words resets potency after the <strong className="text-white">30-Second Rolling Reset Window</strong>.
                    </p>
                  </div>
                </div>

                {/* Vitality Target Breakdown Table */}
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1.5 text-[11px]">
                  <div className="text-cyan-300 font-bold">Flora Species Vitality Thresholds:</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-gray-300">
                    <div className="p-1.5 rounded bg-gray-900/60 border border-gray-800">
                      <span className="text-emerald-400 font-bold">🌱 Standard Tree:</span>
                      <div className="text-gray-400 text-[10px]">10&ndash;15 Vitality Pts</div>
                    </div>
                    <div className="p-1.5 rounded bg-gray-900/60 border border-gray-800">
                      <span className="text-amber-400 font-bold">🌼 Dandelion:</span>
                      <div className="text-gray-400 text-[10px]">15&ndash;20 Vitality Pts</div>
                    </div>
                    <div className="p-1.5 rounded bg-gray-900/60 border border-gray-800">
                      <span className="text-teal-400 font-bold">🌳 Ancient Oak:</span>
                      <div className="text-gray-400 text-[10px]">25&ndash;30 Vitality Pts</div>
                    </div>
                    <div className="p-1.5 rounded bg-gray-900/60 border border-gray-800">
                      <span className="text-orange-400 font-bold">🍊 Orange Tree:</span>
                      <div className="text-gray-400 text-[10px]">20&ndash;25 Vitality Pts</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* THE 300-TILE EXPEDITION & GEOGRAPHY */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">THE 300-TILE EXPEDITION &amp; GEOGRAPHY</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="p-2.5 rounded bg-cyan-950/30 border border-cyan-500/30 space-y-1">
                    <div className="text-cyan-300 font-bold flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5" />
                      <span>West Portal (Tile 0)</span>
                    </div>
                    <p className="text-gray-400">
                      Western boundary rift. Reaching this portal cleanses the entire 300-tile forest and triggers the Grand Daylight Victory.
                    </p>
                  </div>
                  <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-500/30 space-y-1">
                    <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Center Glade (Tile 150)</span>
                    </div>
                    <p className="text-gray-400">
                      Starting sanctuary of light (Tiles 148-152) sheltered from initial toxic corruption.
                    </p>
                  </div>
                  <div className="p-2.5 rounded bg-purple-950/30 border border-purple-500/30 space-y-1">
                    <div className="text-purple-300 font-bold flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5" />
                      <span>East Portal (Tile 300)</span>
                    </div>
                    <p className="text-gray-400">
                      Eastern boundary spire. Reaching this beacon purifies all 300 tiles into an eternal sunlit paradise.
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-gray-400">
                  Because the world spans 300 tiles, maintaining forward momentum with strategically placed botanical waypoints and reading floating affirmations will guide your journey.
                </p>
              </div>
            </div>

            {/* CONTROLS & SEED SOWING */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">CONTROLS &amp; SEED SOWING</div>
              <div className="pl-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Traverse Left / Right:</span>
                  <span className="text-cyan-300 font-bold">[W] [A] [S] [D] / [Arrow Keys]</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Sow Seed (Random Assigned):</span>
                  <span className="text-emerald-300 font-bold">[Spacebar] or [E]</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Cycle / Select Seed Species:</span>
                  <span className="text-amber-300 font-bold">[Q], [Tab], or [1-4]</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Transmit Mindful Affirmation:</span>
                  <span className="text-purple-300 font-bold">[Enter] in CLI Input Dock</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Audio / Sound Effects:</span>
                  <span className="text-pink-300 font-bold">Speaker Icon [🔊 / 🔇]</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Reconstitute Vessel:</span>
                  <span className="text-rose-300 font-bold">[Spacebar] on spirit return</span>
                </div>
              </div>
            </div>

            {/* SACRED FLORA & ETHEREAL WHISPERS */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">SACRED FLORA &amp; ETHEREAL WHISPERS</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <div className="p-3 rounded bg-purple-950/20 border border-purple-500/30 space-y-1 text-[11px]">
                  <div className="text-purple-300 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Spoken Affirmation Memory &amp; Ethereal Whispers</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">
                    Plants form deep empathetic bonds with the princess. Each spoken affirmation is etched permanently in the plant&apos;s essence. Whenever you walk near a plant, its remembered words float gracefully up into the sky as glowing <strong className="text-white">ethereal whispers</strong>, illuminating the forest with past messages of hope.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  {/* Standard Sprout */}
                  <div className="p-3 rounded bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                    <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                      <span>🌱</span>
                      <span>Standard Celestial Tree</span>
                    </div>
                    <p className="text-gray-300">
                      Foundational sacred flora. Cleanses 1 local tile into permanent meadow, restoring <strong className="text-emerald-400">+25 HP</strong> and granting <strong className="text-amber-300">+2 bonus seeds</strong> on full bloom.
                    </p>
                  </div>

                  {/* Dandelion */}
                  <div className="p-3 rounded bg-amber-950/20 border border-amber-500/30 space-y-1.5">
                    <div className="text-amber-300 font-bold flex items-center gap-1.5">
                      <span>🌼</span>
                      <span>Dandelion (Wind Propagation)</span>
                    </div>
                    <p className="text-gray-300">
                      Upon blooming, a celestial breeze sweeps through its petals, releasing wind-blown pappus parachutes that automatically plant <strong className="text-amber-300">3 distant seeds</strong> at random corrupted tiles!
                    </p>
                  </div>

                  {/* Ancient Oak */}
                  <div className="p-3 rounded bg-teal-950/20 border border-teal-500/30 space-y-1.5">
                    <div className="text-teal-300 font-bold flex items-center gap-1.5">
                      <span>🌳</span>
                      <span>Ancient Oak (3-Tile Sanctuary)</span>
                    </div>
                    <p className="text-gray-300">
                      Botanical powerhouse with mycorrhizal root networks. When it blooms, it purifies a <strong className="text-teal-300">3-tile sanctuary</strong> (cleansing current tile plus both adjacent tiles simultaneously).
                    </p>
                  </div>

                  {/* Orange Tree */}
                  <div className="p-3 rounded bg-orange-950/20 border border-orange-500/30 space-y-1.5">
                    <div className="text-orange-300 font-bold flex items-center gap-1.5">
                      <span>🍊</span>
                      <span>Orange Tree (Giant Mode)</span>
                    </div>
                    <p className="text-gray-300">
                      Harvesting celestial citrus triggers <strong className="text-orange-400">Giant Mode</strong>: the princess grows to <strong className="text-white">3x size</strong> with <strong className="text-amber-300">+300 bonus HP</strong> decaying over 15s for unstoppable hazard traversal!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ENVIRONMENTAL HAZARDS */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">ENVIRONMENTAL HAZARDS</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  {/* Quagmire Swamp */}
                  <div className="p-3 rounded bg-rose-950/20 border border-rose-500/30 space-y-1">
                    <div className="text-rose-300 font-bold flex items-center gap-1.5">
                      <span>🕳️</span>
                      <span>Quagmire Swamp</span>
                    </div>
                    <p className="text-gray-300">
                      Dense sludge bogs reducing movement speed and inflicting sink decay. Purify nearby tiles to stabilize the mud!
                    </p>
                  </div>

                  {/* Tempting Bramble Vines */}
                  <div className="p-3 rounded bg-purple-950/20 border border-purple-500/30 space-y-1">
                    <div className="text-purple-300 font-bold flex items-center gap-1.5">
                      <span>🍇</span>
                      <span>Tempting Brambles</span>
                    </div>
                    <p className="text-gray-300">
                      Predatory thorns exerting magnetic gravitational pull toward hazardous thorn clusters.
                    </p>
                  </div>

                  {/* Bat Swarm */}
                  <div className="p-3 rounded bg-indigo-950/20 border border-indigo-500/30 space-y-1">
                    <div className="text-indigo-300 font-bold flex items-center gap-1.5">
                      <span>🦇</span>
                      <span>Bat Swarm</span>
                    </div>
                    <p className="text-gray-300">
                      Aggressive 5-bat aerial squadrons swooping through corrupted corridors. Each hit inflicts <strong className="text-rose-400">-5 HP</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* GRAND DAYLIGHT VICTORY TRANSFORMATION */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">GRAND DAYLIGHT VICTORY TRANSFORMATION</div>
              <div className="pl-4 space-y-2 text-gray-300 text-[11px]">
                <div className="p-3 rounded bg-amber-950/30 border border-amber-500/30 space-y-1.5">
                  <div className="text-amber-300 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Global Sunlit Purification</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">
                    Upon stepping into either <strong className="text-cyan-300">Portal 0 (West Glade)</strong> or <strong className="text-cyan-300">Portal 300 (East Spire)</strong>, the celestial resonance reaches critical mass. The twilight darkness lifts across the entire 300-tile continent: every corrupt tile is permanently purified into lush emerald turf bathed in warm daylight, celestial blooms erupt, and the princess achieves ultimate victory!
                  </p>
                </div>
              </div>
            </div>

            {/* AI SEMANTIC NLP & ANTI-SPAM ENGINE */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">AI SEMANTIC NLP &amp; ANTI-SPAM SPECIFICATION</div>
              <div className="pl-4 space-y-2 text-gray-300 text-[11px]">
                <p>
                  The game engine executes a state-of-the-art hybrid NLP pipeline combining 64-dimensional semantic vector cosine similarity (80% weight) with syntactic negation decision trees (20% weight) to categorize input affirmations into vitality scoring tiers:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1">
                    <div className="text-purple-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      <span>Super Positive Tier (+24 Pts):</span>
                    </div>
                    <p className="text-gray-400">
                      Hybrid score &ge; +0.75. Deep philosophical, metaphorical, or multi-keyword power affirmations (e.g. <em>&ldquo;May radiant hope, peace, and resilience heal our sanctuary&rdquo;</em>).
                    </p>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1">
                    <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                      <span>Standard Positive Tier (+8 Pts):</span>
                    </div>
                    <p className="text-gray-400">
                      Hybrid score &ge; +0.18 to +0.74. Sincere affirmations, daily gratitude, and encouragement (e.g. <em>&ldquo;You are strong and beautiful&rdquo;</em>, <em>&ldquo;Cố lên, bạn làm được&rdquo;</em>).
                    </p>
                  </div>
                </div>
                <div className="p-2.5 rounded bg-amber-950/20 border border-amber-500/30 space-y-1">
                  <div className="text-amber-300 font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Anti-Spam Frequency Decay Function &amp; 30-Second Rolling Window:</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">
                    To prevent repetitive copy-pasting or robotic input spamming, identical or rapid-fire submissions within a 30-second window decay in point yield down to <strong className="text-rose-400">+1 Point</strong>. Varying vocabulary or waiting for the <strong className="text-white">30-Second Rolling Reset Window</strong> to expire restores affirmations to full +24 or +8 point efficacy.
                  </p>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1">
                  <div className="text-cyan-300 font-bold">Recommended Affirmations &amp; Power Words:</div>
                  <div className="text-gray-300">
                    <em>hope, bloom, courage, shine, peace, flourish, radiant, strength, overcome, believe, resilient, thrive, light, sanctuary, yêu thương, hy vọng, kiên cường, hồi sinh, tỏa sáng</em>
                  </div>
                </div>
                <p className="text-gray-400">
                  Multilingual support: Full semantic comprehension for English and Vietnamese (both accented &amp; unaccented). Hostile, pessimistic, or despairing inputs wither plants (Stage -1).
                </p>
              </div>
            </div>

            {/* OBJECTIVES & EXPEDITION TACTICS */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">OBJECTIVES &amp; EXPEDITION TACTICS</div>
              <div className="pl-4 space-y-1 text-gray-300 text-[11px]">
                <p>
                  1. <strong className="text-white">Embrace Mindful Reflection:</strong> Use the 1,000 HP pool to calmly compose heartfelt words of encouragement without fear of rapid depletion.
                </p>
                <p>
                  2. <strong className="text-white">Channel Super Positive Vitality:</strong> Craft rich, inspiring affirmations to trigger the <strong className="text-purple-300">+24 Vitality Point tier</strong> and rapidly bloom flora requiring 10&ndash;30 points.
                </p>
                <p>
                  3. <strong className="text-white">Mind the 30-Second Anti-Spam Window:</strong> Avoid repetitive spamming to prevent decay to +1 Pt; vary your vocabulary and allow the 30-second rolling window to refresh potency.
                </p>
                <p>
                  4. <strong className="text-white">Plant Random Sacred Flora:</strong> Sow seeds along your route, cultivating Standard Trees, Dandelions, Ancient Oaks, and Orange Trees.
                </p>
                <p>
                  5. <strong className="text-white">Listen to Ethereal Whispers:</strong> Approach bloomed plants to see your past affirmations floating into the sky.
                </p>
                <p>
                  6. <strong className="text-white">Giant Mode for Hazard Rushes:</strong> Activate Orange Tree Giant Mode (+300 HP decay) before dashing through Swamps, Bramble gravity wells, or Bat Swarms.
                </p>
                <p>
                  7. <strong className="text-white">Trigger Grand Daylight Victory:</strong> Arrive at <strong className="text-cyan-300">Portal 0 (West Glade)</strong> or <strong className="text-cyan-300">Portal 300 (East Spire)</strong> to purify all 300 tiles into a sunlit paradise!
                </p>
              </div>
            </div>

            {/* Terminal Status Footer */}
            <div className="pt-3 border-t border-gray-800 flex flex-wrap items-center justify-between text-[10px] text-gray-500 font-mono">
              <span>MANPAGE: ECHOES_OF_BLOOM(6) &bull; LIKELIPOP ARCADE SUBSYSTEM</span>
              <span className="text-emerald-400">EXPEDITION STATUS: 300 TILES &bull; 1,000 HP MINDFUL POOL &bull; ONLINE</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
