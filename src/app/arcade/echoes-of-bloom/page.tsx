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
            <span>WORLD: 3000 TILES &bull; 4 BIOMES</span>
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>32-BIT PIXEL ART SANCTUARY</span>
          </span>
        </div>
      </div>

      {/* Game Title & Cyber Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-card border border-purple-500/30 rounded-2xl p-5 shadow-[0_0_25px_rgba(168,85,247,0.12)]">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              32-Bit Pixel Art Masterpiece
            </span>
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
              Linh Xăm Phương Đông
            </span>
            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              3000-Tile Vast Journey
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
            Venture across an expansive 3000-tile forest from Center Glade (Tile 1500) to the twin Exit Portals (Tiles 0 &amp; 3000). Explore breathtaking 32-bit pixel art landscapes &mdash; <strong>Hang Động Sơn Đoòng &amp; Giếng Trời</strong>, <strong>Thác Nước Thần Mộc</strong>, <strong>Dòng Sông Cuộn Trào</strong>, and <strong>Núi Tuyết Băng Giá</strong>. Nurture sacred flora with natural 5&ndash;10s growth cycles, unlock poetic Eastern Divination Verses (<strong>Linh Xăm Phương Đông</strong> ẩn dụ) upon full bloom, and restore eternal daylight to the sanctuary!
          </p>
        </div>

        {/* Action Button: Jump to Manual */}
        <div className="flex items-center gap-2 self-start md:self-center">
          <button
            onClick={scrollToGuide}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:scale-105 active:scale-95 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-purple-400" />
            <span>Sanctuary Codex</span>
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
            <Sparkles className="w-4 h-4" />
            <span>Sinh Trưởng Tự Nhiên &amp; Linh Xăm</span>
          </div>
          <p className="text-gray-400 font-sans leading-relaxed text-[13px]">
            Gieo hạt mầm tức thì với <strong className="text-emerald-400">[Space] / [E]</strong>. Cây tự động sinh trưởng qua các giai đoạn trong <strong className="text-white">5 đến 10 giây</strong>. Khi hoa nở rộ, cổ thụ sẽ ban tặng <strong className="text-amber-300">Linh Xăm Phương Đông ẩn dụ</strong> mang triết lý nhân sinh sâu sắc!
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-colors space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <Compass className="w-4 h-4" />
            <span>32-Bit Pixel Art Landmarks</span>
          </div>
          <p className="text-gray-400 font-sans leading-relaxed text-[13px]">
            Immerse yourself in artisanal 32-bit pixel art: <strong className="text-teal-300">Sơn Đoòng Cavern</strong> with stalactites, dripping water &amp; volumetric God Rays; multi-tier <strong className="text-sky-300">Cascading Waterfalls</strong> with prismatic rainbow arcs; churning <strong className="text-blue-300">River Rapids</strong> with driftwood logs; and <strong className="text-cyan-200">Snowy Mountain</strong> peaks with roaring stone braziers.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyber-card border border-cyber-border hover:border-amber-500/40 transition-colors space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <MapPin className="w-4 h-4" />
            <span>3000 Tiles &amp; Daylight Victory</span>
          </div>
          <p className="text-gray-400 font-sans leading-relaxed text-[13px]">
            Journey from <strong className="text-white">Center Glade (Tile 1500)</strong> across 3000 tiles. Cultivate celestial Dandelions, Ancient Oaks, and Orange Trees with Giant Mode. Reaching <strong className="text-amber-300">Portal 0</strong> or <strong className="text-amber-300">Portal 3000</strong> restores eternal warm sunshine across the entire realm!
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
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span className="text-cyan-400">codex://</span>
              <span>echoes-of-bloom.6</span>
              <span className="text-[10px] text-gray-500 uppercase px-1.5 py-0.5 rounded bg-gray-800 border border-gray-700">
                SANCTUARY CODEX &bull; 3000 TILES &bull; 32-BIT PIXEL ART
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="hidden sm:inline font-mono text-[11px] text-purple-300">
              {isGuideOpen ? "[ - COLLAPSE CODEX ]" : "[ + EXPAND CODEX ]"}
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
              <span>32-Bit Pixel Art Sanctuary &amp; Eastern Oracle</span>
              <span>ECHOES-OF-BLOOM(6)</span>
            </div>

            {/* NAME */}
            <div className="space-y-1">
              <div className="font-bold text-emerald-400 tracking-wider">NAME</div>
              <div className="pl-4 text-gray-200">
                <strong>echoes-of-bloom</strong> &mdash; An expansive 3000-tile 32-bit pixel art sanctuary RPG featuring natural 5-10s botanical growth, poetic Eastern oracle verses, and natural ecological wonders
              </div>
            </div>

            {/* SYNOPSIS */}
            <div className="space-y-1">
              <div className="font-bold text-emerald-400 tracking-wider">SYNOPSIS</div>
              <div className="pl-4 font-mono text-cyan-300">
                echoes-of-bloom [--player=princess] [--hp=1000] [--tiles=3000] [--growth-time=5-10s] [--oracle=eastern-divination] [--biomes=son-doong,waterfall,rapids,snow-mountain] [--victory=daylight-transformation]
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-1.5">
              <div className="font-bold text-emerald-400 tracking-wider">DESCRIPTION</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <p>
                  The princess awakens at the <strong>Center Glade (Tile 1500)</strong> in the shade of the colossal <strong>Cây Đại Thụ Thần Mộc (World Tree)</strong>. The ancient continent spans <strong>3000 tiles</strong> of diverse geological wonders, plagued by creeping miasma and toxic shadows. Equipped with a generous <strong>1,000 HP baseline pool</strong>, the journey emphasizes mindfulness, exploration, and botanical nurturing.
                </p>
                <p>
                  Instead of wordplay or puzzle interruptions, nurturing plants is pure and serene: simply sow a seed, and watch it naturally advance through botanical growth stages (Hạt mầm &rarr; Nảy mầm &rarr; Cây con &rarr; Đơm nụ) over a random <strong>5 to 10-second cycle</strong>. Upon reaching full bloom, the tree whispers an authentic <strong>Eastern Divination Slip (Quẻ Xăm Phương Đông / Sấm thi ẩn dụ)</strong> with profound life philosophies!
                </p>
                <p>
                  <strong>Grand Daylight Victory Transformation:</strong> Reaching either the West Portal (Tile 0) or the East Portal (Tile 3000) permanently dispels the twilight darkness across all 3000 tiles, bathing the continent in warm golden sunshine!
                </p>
              </div>
            </div>

            {/* BOTANICAL GROWTH & EASTERN ORACLE VERSES */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">BOTANICAL GROWTH &amp; EASTERN ORACLE VERSES (LINH XĂM PHƯƠNG ĐÔNG)</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <div className="p-3 rounded bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                  <div className="text-emerald-300 font-bold flex items-center gap-1.5 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                    <span>Linh Xăm Phương Đông Cổ Truyền (Sấm Thi Ẩn Dụ)</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    Mỗi khi một mầm cây vươn mình nở hoa rực rỡ, linh hồn ngàn năm của cỏ cây sẽ ban cho công chúa một bài sấm thi / quẻ xăm cổ (như <em>&ldquo;Khô Mộc Phùng Xuân&rdquo;</em>, <em>&ldquo;Mai Hoa Nghinh Tuyết&rdquo;</em>, <em>&ldquo;Liễu Ám Hoa Minh&rdquo;</em>, <em>&ldquo;Thủy Đáo Cừ Thành&rdquo;</em>...). Các quẻ xăm chứa đựng triết lý Đông phương sâu sắc về sự nhẫn nại, kiên định và hy vọng.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1">
                    <span className="text-emerald-400 font-bold">1. Gieo Hạt Tức Thì:</span>
                    <p className="text-gray-400">Bấm [Space], [E] hoặc nút [🌱 Gieo Mầm] để cắm rễ mầm cây mới vào lòng đất mẹ.</p>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1">
                    <span className="text-amber-400 font-bold">2. Sinh Trưởng Tự Nhiên (5-10s):</span>
                    <p className="text-gray-400">Cây tự động lớn qua 4 giai đoạn sinh trưởng trực quan và nở hoa sau 5 đến 10 giây.</p>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-gray-800 space-y-1">
                    <span className="text-cyan-400 font-bold">3. Ban Tặng Linh Xăm:</span>
                    <p className="text-gray-400">Hoa nở phát sáng và ngâm nga câu sấm thi, bay lượn trên bầu trời thành lời thì thầm mỗi khi bạn đến gần.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 32-BIT PIXEL ART BIOMES & LANDMARKS */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">32-BIT PIXEL ART BIOMES &amp; LANDMARKS</div>
              <div className="pl-4 space-y-2 text-gray-300">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                  {/* Sơn Đoòng */}
                  <div className="p-3 rounded bg-teal-950/30 border border-teal-500/40 space-y-1">
                    <div className="text-teal-300 font-bold flex items-center gap-1.5">
                      <span>🪨</span>
                      <span>Hang Động Sơn Đoòng &amp; Giếng Trời (Tile 1560)</span>
                    </div>
                    <p className="text-gray-300">
                      Subterranean limestone cavern with 3D chiseled ceilings, hanging stalactites with animated water drips, glowing violet crystals, and colossal volumetric God Rays piercing the Doline ceiling with dancing golden dust motes.
                    </p>
                  </div>

                  {/* Waterfall */}
                  <div className="p-3 rounded bg-sky-950/30 border border-sky-500/40 space-y-1">
                    <div className="text-sky-300 font-bold flex items-center gap-1.5">
                      <span>🌊</span>
                      <span>Thác Nước Thần Mộc &amp; Hồ Thiêng (Tile 1500)</span>
                    </div>
                    <p className="text-gray-300">
                      Multi-tier cascading waterfall falling at 3 distinct velocities, churning plunge pool foam with concentric ripples, floating pixel lotus pads with blooming flowers, and a shimmering prismatic 5-band rainbow arc.
                    </p>
                  </div>

                  {/* River Rapids */}
                  <div className="p-3 rounded bg-blue-950/30 border border-blue-500/40 space-y-1">
                    <div className="text-blue-300 font-bold flex items-center gap-1.5">
                      <span>🛶</span>
                      <span>Dòng Sông Cuộn Trào &amp; Bè Gỗ (Tile 1460)</span>
                    </div>
                    <p className="text-gray-300">
                      High-velocity whitewater rapids with multi-harmonic wave crests, horizontal streaming current lines, floating driftwood logs bobbing dynamically with foaming wakes, and riverbank reeds swaying in the wind.
                    </p>
                  </div>

                  {/* Snowy Mountain */}
                  <div className="p-3 rounded bg-cyan-950/30 border border-cyan-500/40 space-y-1">
                    <div className="text-cyan-300 font-bold flex items-center gap-1.5">
                      <span>❄️</span>
                      <span>Núi Tuyết &amp; Đuốc Đá Cổ Xưa (Tile 1635)</span>
                    </div>
                    <p className="text-gray-300">
                      Glacial permafrost shelves with crystalline diamond sparkle glints, drifting snow flurries, ancient carved stone braziers with roaring 32-bit animated pixel flames casting warm ambient light, and seamless icicle cliffs.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CONTROLS & SEED SOWING */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">CONTROLS &amp; SEED SOWING</div>
              <div className="pl-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Traverse Left / Right:</span>
                  <span className="text-cyan-300 font-bold">[A] [D] / [◄] [►] Buttons</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Jump / High Leap:</span>
                  <span className="text-amber-300 font-bold">[W] / [▲] Button</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Sow Seed:</span>
                  <span className="text-emerald-300 font-bold">[Space] / [E] / [🌱 Gieo Mầm]</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Listen to Eastern Oracle:</span>
                  <span className="text-purple-300 font-bold">Tap / Walk near Bloomed Tree</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Point &amp; Click Navigation:</span>
                  <span className="text-teal-300 font-bold">Tap / Click anywhere on Canvas</span>
                </div>
                <div className="p-2.5 rounded bg-black/40 border border-gray-800 flex items-center justify-between">
                  <span className="text-gray-400">Fast Travel Teleport:</span>
                  <span className="text-pink-300 font-bold">Header Biome Quick-Warp Buttons</span>
                </div>
              </div>
            </div>

            {/* SACRED FLORA & POWERS */}
            <div className="space-y-2">
              <div className="font-bold text-emerald-400 tracking-wider">SACRED FLORA SPECIES &amp; POWERS</div>
              <div className="pl-4 grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                {/* Dandelion */}
                <div className="p-3 rounded bg-amber-950/20 border border-amber-500/30 space-y-1.5">
                  <div className="text-amber-300 font-bold flex items-center gap-1.5">
                    <span>🌼</span>
                    <span>Dandelion (Sinh Tử Luân Hồi)</span>
                  </div>
                  <p className="text-gray-300">
                    Khi nở hoa rực rỡ, gió thần phân tán ngẫu nhiên <strong className="text-amber-300">0 hoặc 1 hạt dù</strong> nảy mầm xa. Thấm đượm triết lý &ldquo;có sinh có tử&rdquo;, bồ công anh có vòng đời từ <strong className="text-amber-300">10 đến 20 giây</strong>; khi kết thúc vòng đời, hoa sẽ lụi tàn và ô đất trở về độc hại.
                  </p>
                </div>

                {/* Ancient Oak */}
                <div className="p-3 rounded bg-teal-950/20 border border-teal-500/30 space-y-1.5">
                  <div className="text-teal-300 font-bold flex items-center gap-1.5">
                    <span>🌳</span>
                    <span>Ancient Oak (3-Tile Sanctuary)</span>
                  </div>
                  <p className="text-gray-300">
                    Botanical powerhouse with deep mycorrhizal root networks. When reaching Stage 4 Bloom, it purifies a <strong className="text-teal-300">3-tile sanctuary</strong> (current tile plus both neighbors) simultaneously.
                  </p>
                </div>

                {/* Orange Tree */}
                <div className="p-3 rounded bg-orange-950/20 border border-orange-500/30 space-y-1.5">
                  <div className="text-orange-300 font-bold flex items-center gap-1.5">
                    <span>🍊</span>
                    <span>Orange Tree (Giant Mode)</span>
                  </div>
                  <p className="text-gray-300">
                    Harvesting citrus at Stage 4 Bloom triggers <strong className="text-orange-400">Giant Mode</strong>: the princess expands to <strong className="text-white">3x size</strong> with <strong className="text-amber-300">+300 bonus HP</strong> decaying over 15s for unstoppable traversal!
                  </p>
                </div>
              </div>
            </div>

            {/* Terminal Status Footer */}
            <div className="pt-3 border-t border-gray-800 flex flex-wrap items-center justify-between text-[10px] text-gray-500 font-mono">
              <span>CODEX: ECHOES_OF_BLOOM(6) &bull; LIKELIPOP ARCADE SUBSYSTEM</span>
              <span className="text-emerald-400">EXPEDITION STATUS: 3000 TILES &bull; 32-BIT PIXEL ART &bull; EASTERN ORACLE ONLINE</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
