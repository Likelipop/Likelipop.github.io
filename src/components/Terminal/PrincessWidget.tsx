'use client';

import React, { useState, useEffect } from 'react';
import { Play, Sprout } from 'lucide-react';
import { gameAudio } from '@/lib/gameAudio';

export interface PrincessWidgetProps {
  onPlay?: () => void;
}

export function PrincessWidget({ onPlay }: PrincessWidgetProps) {
  const [frame, setFrame] = useState(0);
  const [isBlessed, setIsBlessed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 700);
    return () => clearInterval(timer);
  }, []);

  const triggerBlessing = () => {
    setIsBlessed(true);
    try {
      gameAudio.playAffirmationSuccess();
    } catch {
      // Audio autoplay policy fallback
    }
    setTimeout(() => setIsBlessed(false), 2500);
  };

  const handlePlayClick = () => {
    try {
      gameAudio.playBloomFanfare();
    } catch {
      // Audio autoplay policy fallback
    }
    if (onPlay) {
      onPlay();
    }
  };

  // Breathing offset: subtle 1-pixel vertical rise on inhale frames
  const bY = frame === 1 || frame === 2 ? -1 : 0;
  // Hair sway offset: subtle horizontal sway on alternate frames
  const hSway = frame === 1 || frame === 3 ? 1 : 0;
  // Eye state: gentle blink / happy squint on frame 2 or when blessed
  const isBlinking = frame === 2 || isBlessed;

  return (
    <div className="text-terminal-green font-mono text-xs sm:text-sm select-none flex flex-col sm:flex-row items-center justify-center gap-3 w-full h-full">
      {/* Pixel Art Princess & Celestial Sprout SVG Container */}
      <div
        onClick={triggerBlessing}
        className="cursor-pointer group flex flex-col items-center justify-center p-2 rounded-lg border border-emerald-500/40 bg-black/60 hover:border-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_20px_rgba(16,185,129,0.35)] shrink-0"
        title="Click Princess Bloom to receive her woodland blessing!"
      >
        <svg
          viewBox="0 0 36 30"
          className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36"
          style={{ shapeRendering: 'crispEdges' }}
        >
          {/* --- Golden Sunshine Rays & Celestial Atmosphere --- */}
          <rect x="2" y="1" width="4" height="2" fill="#FDE047" opacity="0.25" />
          <rect x="7" y="2" width="6" height="3" fill="#FEF08A" opacity="0.2" />
          <rect x="18" y="1" width="8" height="2" fill="#FDE047" opacity="0.15" />
          <rect x="28" y="2" width="5" height="3" fill="#FEF08A" opacity="0.25" />

          {/* Drifting Golden Sunlight Motes */}
          <rect x="4" y={((frame + 1) % 4) + 3} width="1" height="1" fill="#FDE047" />
          <rect x="17" y={((frame + 2) % 4) + 2} width="1" height="1" fill="#FEF08A" />
          <rect x="31" y={((frame + 3) % 4) + 4} width="1" height="1" fill="#FDE047" />
          <rect x="27" y={(frame % 4) + 2} width="1" height="1" fill="#FFFFFF" opacity="0.8" />

          {/* --- 3-Tile Green Grass Patch with Earth & Roots --- */}
          {/* Ground Drop Shadow */}
          <rect x="2" y="29" width="32" height="1" fill="#000000" opacity="0.6" />

          {/* Earth / Soil Base */}
          <rect x="3" y="27" width="30" height="2" fill="#451A03" />
          <rect x="4" y="26" width="28" height="1" fill="#78350F" />
          {/* Soil pebbles & root specks */}
          <rect x="6" y="28" width="2" height="1" fill="#292524" />
          <rect x="15" y="28" width="1" height="1" fill="#292524" />
          <rect x="24" y="28" width="2" height="1" fill="#292524" />
          <rect x="10" y="27" width="1" height="1" fill="#92400E" />
          <rect x="28" y="27" width="1" height="1" fill="#92400E" />

          {/* Dark Turf Underlayer */}
          <rect x="3" y="25" width="30" height="1" fill="#15803D" />

          {/* Lush Green Grass Top (Tile 1: x=3..12, Tile 2: x=13..22, Tile 3: x=23..32) */}
          <rect x="3" y="24" width="30" height="1" fill="#22C55E" />

          {/* Animated Grass Blade Tips & Wildflowers */}
          {/* Tile 1 Blades */}
          <rect x="4" y="23" width="1" height="1" fill="#86EFAC" />
          <rect x="7" y="23" width="1" height="1" fill="#4ADE80" />
          <rect x="9" y="23" width="1" height="1" fill="#86EFAC" />
          <rect x="12" y="23" width="1" height="1" fill="#4ADE80" />

          {/* Tile 2 Blades (Under Princess) */}
          <rect x="14" y="23" width="1" height="1" fill="#86EFAC" />
          <rect x="18" y="23" width="1" height="1" fill="#4ADE80" />
          <rect x="21" y="23" width="1" height="1" fill="#86EFAC" />

          {/* Tile 3 Blades (Around Sprout) */}
          <rect x="25" y="23" width="1" height="1" fill="#86EFAC" />
          <rect x="28" y="23" width="1" height="1" fill="#4ADE80" />
          <rect x="31" y="23" width="1" height="1" fill="#86EFAC" />

          {/* Left Wildflower (Pink Rosebud - pulses with frame) */}
          <rect x="5" y="22" width="1" height="2" fill="#15803D" />
          <rect x="4" y="23" width="1" height="1" fill="#22C55E" />
          {frame % 2 === 0 ? (
            <>
              <rect x="4" y="21" width="3" height="2" fill="#EC4899" />
              <rect x="5" y="21" width="1" height="1" fill="#FEF08A" />
            </>
          ) : (
            <>
              <rect x="4" y="20" width="3" height="3" fill="#F472B6" />
              <rect x="5" y="21" width="1" height="1" fill="#FFFFFF" />
              <rect x="3" y="21" width="1" height="1" fill="#FBCFE8" opacity="0.8" />
              <rect x="7" y="21" width="1" height="1" fill="#FBCFE8" opacity="0.8" />
            </>
          )}

          {/* Right Wildflower (Sky Blue Bellflower - pulses with frame) */}
          <rect x="30" y="22" width="1" height="2" fill="#15803D" />
          <rect x="31" y="23" width="1" height="1" fill="#22C55E" />
          {frame % 2 === 1 ? (
            <>
              <rect x="29" y="20" width="3" height="3" fill="#38BDF8" />
              <rect x="30" y="21" width="1" height="1" fill="#FEF08A" />
              <rect x="28" y="21" width="1" height="1" fill="#BAE6FD" opacity="0.7" />
            </>
          ) : (
            <>
              <rect x="29" y="21" width="3" height="2" fill="#0284C7" />
              <rect x="30" y="21" width="1" height="1" fill="#FEF08A" />
            </>
          )}

          {/* Small Golden Buttercup Daisy on Middle-Left */}
          <rect x="10" y="23" width="2" height="1" fill="#FBBF24" />
          <rect x="10" y="22" width="1" height="1" fill="#FEF08A" />

          {/* --- Princess (Sitting / Kneeling gently facing right) --- */}

          {/* Flowing Golden / Celestial Hair Backlayer */}
          <rect x={7 + hSway} y={10 + bY} width="5" height="9" fill="#D97706" />
          <rect x={6 + hSway} y={13 + bY} width="4" height="8" fill="#F59E0B" />
          <rect x={5 + hSway} y={16 + bY} width="4" height="6" fill="#FBBF24" />
          {/* Hair curls resting on grass */}
          <rect x={5 + hSway} y="22" width="4" height="2" fill="#FBBF24" />
          <rect x={4 + hSway} y="23" width="2" height="1" fill="#D97706" />

          {/* Kneeling Gown / Robe (Lush Emerald & Forest Greens with Gold Hem) */}
          <rect x="9" y={17 + bY} width="7" height="6" fill="#065F46" />
          <rect x="8" y="21" width="9" height="3" fill="#047857" />
          <rect x="8" y="23" width="10" height="2" fill="#059669" />
          {/* Gown Folds & Highlights */}
          <rect x="10" y={18 + bY} width="4" height="4" fill="#10B981" />
          <rect x="9" y="22" width="7" height="1" fill="#34D399" />
          {/* Gold Embroidered Hemline */}
          <rect x="8" y="24" width="10" height="1" fill="#FBBF24" />
          {/* Peeking Gold Slipper */}
          <rect x="7" y="23" width="2" height="2" fill="#D97706" />
          <rect x="7" y="24" width="1" height="1" fill="#FBBF24" />

          {/* Princess Bodice & Shoulders */}
          <rect x="11" y={14 + bY} width="5" height="4" fill="#059669" />
          <rect x="12" y={14 + bY} width="3" height="3" fill="#10B981" />
          {/* White Lace Collar & Golden Brooch */}
          <rect x="13" y={14 + bY} width="3" height="1" fill="#FFFFFF" />
          <rect x="14" y={15 + bY} width="1" height="1" fill="#F59E0B" />

          {/* Princess Head & Face */}
          <rect x="11" y={8 + bY} width="6" height="6" fill="#FCD34D" /> {/* Hair mass */}
          <rect x="12" y={9 + bY} width="6" height="5" fill="#FFE4C4" /> {/* Skin */}
          <rect x="17" y={10 + bY} width="1" height="3" fill="#FFE4C4" /> {/* Cute nose/profile */}

          {/* Hair Bangs & Front Strand */}
          <rect x="11" y={7 + bY} width="6" height="2" fill="#FBBF24" />
          <rect x="11" y={9 + bY} width="2" height="3" fill="#FDE047" />
          <rect x="13" y={8 + bY} width="4" height="1" fill="#FEF08A" />

          {/* Golden Flower Crown / Circlet */}
          <rect x="12" y={6 + bY} width="5" height="1" fill="#F59E0B" />
          <rect x="14" y={5 + bY} width="2" height="2" fill="#F43F5E" /> {/* Crown Ruby Blossom */}
          <rect x="15" y={5 + bY} width="1" height="1" fill="#FEF08A" />
          {frame % 2 === 0 && (
            <rect x="13" y={5 + bY} width="1" height="1" fill="#FFFFFF" />
          )}

          {/* Rosy Cheek */}
          <rect x="15" y={12 + bY} width="2" height="1" fill="#FDA4AF" />

          {/* Gentle Eyes */}
          {isBlinking ? (
            // Blinking / Happy Smiling Eye ^_^
            <>
              <rect x="14" y={10 + bY} width="1" height="1" fill="#047857" />
              <rect x="15" y={9 + bY} width="2" height="1" fill="#047857" />
              <rect x="17" y={10 + bY} width="1" height="1" fill="#047857" />
            </>
          ) : (
            // Open Emerald Anime Eye with Sparkle Reflection
            <>
              <rect x="14" y={9 + bY} width="3" height="3" fill="#064E3B" />
              <rect x="15" y={10 + bY} width="2" height="2" fill="#059669" />
              <rect x="14" y={9 + bY} width="1" height="1" fill="#FFFFFF" />
              <rect x="16" y={11 + bY} width="1" height="1" fill="#6EE7B7" />
            </>
          )}

          {/* Gentle Smile */}
          <rect x="16" y={13 + bY} width="1" height="1" fill="#E11D48" />

          {/* Princess Arms & Reaching Hands (Nurturing the Sprout) */}
          <rect x="14" y={15 + bY} width="3" height="2" fill="#059669" />
          <rect x="16" y={16 + bY} width="3" height="2" fill="#10B981" />
          <rect x="18" y={17 + bY} width="2" height="2" fill="#FFFFFF" /> {/* Lace cuff */}
          {/* Hands cupping beneath the glowing sprout */}
          <rect x="19" y={18 + bY} width="3" height="2" fill="#FFE4C4" />
          <rect x="20" y={19 + bY} width="2" height="1" fill="#FBCFE8" />

          {/* --- Glowing Celestial Sprout (Planted in Grass) --- */}
          {/* Small soil mound around seedling */}
          <rect x="21" y="23" width="5" height="2" fill="#78350F" />
          <rect x="22" y="22" width="3" height="1" fill="#92400E" />

          {/* Sprout Stem */}
          <rect x="23" y="18" width="1" height="5" fill="#16A34A" />
          <rect x="23" y="19" width="1" height="3" fill="#22C55E" />

          {/* Sprout Leaves (Animated gentle sway) */}
          {frame === 0 || frame === 2 ? (
            <>
              <rect x="21" y="19" width="2" height="1" fill="#4ADE80" />
              <rect x="21" y="18" width="1" height="1" fill="#86EFAC" />
              <rect x="24" y="18" width="2" height="1" fill="#4ADE80" />
              <rect x="25" y="17" width="1" height="1" fill="#86EFAC" />
            </>
          ) : (
            <>
              <rect x="21" y="18" width="2" height="1" fill="#4ADE80" />
              <rect x="20" y="17" width="1" height="1" fill="#86EFAC" />
              <rect x="24" y="17" width="2" height="1" fill="#4ADE80" />
              <rect x="25" y="16" width="1" height="1" fill="#86EFAC" />
            </>
          )}

          {/* Celestial Glowing Bud / Bloom Core (Pulse Animation) */}
          {frame === 0 && (
            <>
              <rect x="22" y="15" width="3" height="3" fill="#FDE047" opacity="0.6" />
              <rect x="23" y="16" width="1" height="2" fill="#FEF08A" />
              <rect x="23" y="15" width="1" height="1" fill="#FFFFFF" />
            </>
          )}

          {frame === 1 && (
            <>
              <rect x="21" y="14" width="5" height="5" fill="#FDE047" opacity="0.4" />
              <rect x="22" y="15" width="3" height="3" fill="#FDE047" />
              <rect x="23" y="15" width="1" height="2" fill="#FFFFFF" />
              <rect x="22" y="16" width="1" height="1" fill="#FEF08A" />
              <rect x="24" y="16" width="1" height="1" fill="#FEF08A" />
            </>
          )}

          {frame === 2 && (
            <>
              {/* Radiance Burst Frame */}
              <rect x="20" y="13" width="7" height="7" fill="#FEF08A" opacity="0.3" />
              <rect x="21" y="14" width="5" height="5" fill="#FDE047" opacity="0.7" />
              <rect x="22" y="15" width="3" height="3" fill="#FFFFFF" />
              <rect x="23" y="14" width="1" height="1" fill="#67E8F9" />
              <rect x="23" y="18" width="1" height="1" fill="#67E8F9" />
              <rect x="19" y="16" width="1" height="1" fill="#67E8F9" />
              <rect x="27" y="16" width="1" height="1" fill="#67E8F9" />
            </>
          )}

          {frame === 3 && (
            <>
              <rect x="21" y="14" width="5" height="5" fill="#FDE047" opacity="0.5" />
              <rect x="22" y="15" width="3" height="3" fill="#FEF08A" />
              <rect x="23" y="15" width="1" height="2" fill="#FFFFFF" />
            </>
          )}

          {/* --- Animated Rising Golden Sparkles from Sprout --- */}
          {/* Sparkle Stream A */}
          {frame === 0 && (
            <rect x="24" y="13" width="1" height="1" fill="#FEF08A" />
          )}
          {frame === 1 && (
            <>
              <rect x="25" y="10" width="1" height="1" fill="#FDE047" />
              <rect x="24" y="10" width="3" height="1" fill="#FFFFFF" opacity="0.7" />
            </>
          )}
          {frame === 2 && (
            <>
              <rect x="24" y="7" width="1" height="1" fill="#FFFFFF" />
              <rect x="26" y="8" width="1" height="1" fill="#FEF08A" />
            </>
          )}
          {frame === 3 && (
            <>
              <rect x="25" y="4" width="1" height="1" fill="#FEF08A" opacity="0.6" />
              <rect x="23" y="6" width="1" height="1" fill="#67E8F9" opacity="0.8" />
            </>
          )}

          {/* Sparkle Stream B (Arcing from Princess's blessing hand) */}
          {frame === 0 && (
            <rect x="19" y="16" width="1" height="1" fill="#FDE047" />
          )}
          {frame === 1 && (
            <rect x="20" y="13" width="1" height="1" fill="#FEF08A" />
          )}
          {frame === 2 && (
            <rect x="22" y="10" width="1" height="1" fill="#FFFFFF" />
          )}
          {frame === 3 && (
            <rect x="21" y="7" width="1" height="1" fill="#A7F3D0" />
          )}

          {/* Extra Blessing Aura Sparkles when clicked */}
          {isBlessed && (
            <>
              <rect x="10" y="4" width="2" height="2" fill="#FDE047" />
              <rect x="15" y="2" width="2" height="2" fill="#FFFFFF" />
              <rect x="28" y="6" width="2" height="2" fill="#67E8F9" />
              <rect x="2" y="18" width="2" height="2" fill="#F472B6" />
              <rect x="33" y="15" width="2" height="2" fill="#FDE047" />
              <rect x="8" y="12" width="1" height="1" fill="#FEF08A" />
              <rect x="27" y="12" width="1" height="1" fill="#FEF08A" />
            </>
          )}
        </svg>

        <span className="text-[10px] text-emerald-400/80 font-mono mt-1 group-hover:text-emerald-300 transition-colors flex items-center gap-1">
          <span>[Princess Bloom]</span>
          {isBlessed ? (
            <span className="text-pink-300 font-bold">✨ *Nature awakens!* ✨</span>
          ) : (
            <span className="text-emerald-500/70 group-hover:text-emerald-300">• click to bless •</span>
          )}
        </span>
      </div>

      {/* Retro Minimalist Dialogue Box & Play Action Card */}
      <div className="relative border border-emerald-500/50 bg-black/60 rounded-md p-3.5 w-full h-full flex flex-col justify-between text-left shadow-[0_0_12px_rgba(16,185,129,0.15)] space-y-2">
        {/* Character Title & Friendly Greeting */}
        <div className="text-emerald-400 font-bold text-xs sm:text-sm flex items-center gap-2">
          <Sprout className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
          <span>*smiles gently* Welcome to Echoes of Bloom!</span>
        </div>

        {/* 1 Single Concise Introduction Line */}
        <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
          Sow seeds of hope and nurture the ancient forest back to life with mindful affirmations.
        </p>

        {/* 1 Single Clean Play Button */}
        <div className="pt-1">
          <button
            onClick={handlePlayClick}
            title="Play Echoes of Bloom"
            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm rounded border border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.35)] hover:shadow-[0_0_18px_rgba(16,185,129,0.55)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer group"
          >
            <span className="text-sm group-hover:rotate-12 transition-transform">🌸</span>
            <span>Play Echoes of Bloom</span>
            <Play className="w-3.5 h-3.5 fill-white text-white opacity-85 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default PrincessWidget;
