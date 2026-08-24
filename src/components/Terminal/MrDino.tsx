'use client';

import React, { useState, useEffect } from 'react';

export function MrDino() {
  const [frame, setFrame] = useState(0);
  const [isHappy, setIsHappy] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 700);
    return () => clearInterval(timer);
  }, []);

  const triggerHappy = () => {
    setIsHappy(true);
    setTimeout(() => setIsHappy(false), 2000);
  };

  // Dino eye states based on frame & happiness
  const isBlinking = frame === 2 && !isHappy;

  return (
    <div className="text-terminal-amber font-mono text-xs sm:text-sm select-none flex flex-col sm:flex-row items-center justify-center gap-3 w-full h-full">
      {/* Pixel Art Dino SVG Container */}
      <div 
        onClick={triggerHappy}
        className="cursor-pointer group flex flex-col items-center justify-center p-2 rounded border border-terminal-amber/30 bg-black/40 hover:border-terminal-amber transition-all shadow-[0_0_10px_rgba(255,176,0,0.15)] hover:shadow-[0_0_15px_rgba(255,176,0,0.35)] shrink-0"
        title="Click Mr. Dino to say hello!"
      >
        <svg
          viewBox="0 0 28 26"
          className="w-24 h-24 sm:w-28 sm:h-28"
          style={{ shapeRendering: 'crispEdges' }}
        >
          {/* Back Spikes / Dorsal Plates */}
          <rect x="7" y={frame % 2 === 0 ? "5" : "6"} width="2" height="2" fill="#FF8800" />
          <rect x="5" y={frame % 2 === 0 ? "8" : "9"} width="2" height="2" fill="#FF8800" />
          <rect x="3" y={frame === 1 || frame === 3 ? "11" : "12"} width="2" height="2" fill="#FF8800" />
          <rect x="1" y={frame === 1 || frame === 3 ? "14" : "15"} width="2" height="2" fill="#FF8800" />

          {/* Dino Head & Snout */}
          <rect x="10" y="3" width="9" height="8" fill="#FFB000" />
          <rect x="19" y="5" width="5" height="5" fill="#FFB000" />
          <rect x="19" y="10" width="3" height="1" fill="#FFB000" />

          {/* Little Butler Bow Tie / Collar */}
          <rect x="11" y="11" width="4" height="2" fill="#FF3333" />
          <rect x="12" y="11" width="2" height="2" fill="#FFFFFF" />

          {/* Nostril */}
          <rect x="22" y="6" width="1" height="1" fill="#7A4B00" />

          {/* Eye */}
          {isHappy ? (
            // Happy squinting eye ^
            <>
              <rect x="14" y="6" width="1" height="1" fill="#000000" />
              <rect x="15" y="5" width="1" height="1" fill="#000000" />
              <rect x="16" y="6" width="1" height="1" fill="#000000" />
            </>
          ) : isBlinking ? (
            // Blinking line eye -
            <rect x="14" y="6" width="3" height="1" fill="#000000" />
          ) : (
            // Normal open eye with reflection
            <>
              <rect x="14" y="5" width="3" height="3" fill="#000000" />
              <rect x="14" y="5" width="1" height="1" fill="#FFFFFF" />
            </>
          )}

          {/* Cute Tooth / Smile */}
          <rect x="21" y="9" width="1" height="1" fill="#FFFFFF" />

          {/* Body */}
          <rect x="7" y="10" width="8" height="7" fill="#FFB000" />
          <rect x="6" y="12" width="2" height="5" fill="#FFB000" />

          {/* Belly Highlight */}
          <rect x="11" y="13" width="3" height="4" fill="#FFD266" />

          {/* Tiny T-Rex Arms */}
          {frame === 0 || frame === 2 ? (
            <>
              <rect x="15" y="12" width="3" height="2" fill="#FFB000" />
              <rect x="17" y="14" width="2" height="1" fill="#FFB000" />
            </>
          ) : (
            <>
              <rect x="15" y="11" width="3" height="2" fill="#FFB000" />
              <rect x="17" y="12" width="2" height="1" fill="#FFB000" />
            </>
          )}

          {/* Animated Wagging Tail */}
          {frame === 0 || frame === 2 ? (
            <>
              <rect x="4" y="13" width="3" height="3" fill="#FFB000" />
              <rect x="2" y="14" width="2" height="3" fill="#FFB000" />
              <rect x="0" y="15" width="2" height="2" fill="#FFB000" />
            </>
          ) : (
            <>
              <rect x="4" y="12" width="3" height="3" fill="#FFB000" />
              <rect x="2" y="12" width="2" height="3" fill="#FFB000" />
              <rect x="0" y="13" width="2" height="2" fill="#FFB000" />
            </>
          )}

          {/* Legs & Feet (Walking / Stepping cycle) */}
          {frame === 0 || frame === 1 ? (
            <>
              {/* Left leg down */}
              <rect x="7" y="17" width="3" height="4" fill="#E69500" />
              <rect x="6" y="21" width="4" height="2" fill="#E69500" />
              {/* Right leg slightly back */}
              <rect x="11" y="17" width="3" height="5" fill="#FFB000" />
              <rect x="11" y="22" width="4" height="2" fill="#FFB000" />
            </>
          ) : (
            <>
              {/* Left leg forward */}
              <rect x="6" y="17" width="3" height="5" fill="#E69500" />
              <rect x="5" y="22" width="4" height="2" fill="#E69500" />
              {/* Right leg back */}
              <rect x="12" y="17" width="3" height="4" fill="#FFB000" />
              <rect x="12" y="21" width="4" height="2" fill="#FFB000" />
            </>
          )}

          {/* Ground shadow pixels */}
          <rect x="4" y="24" width="13" height="1" fill="#332200" />
        </svg>

        <span className="text-[10px] text-terminal-amber/70 font-mono mt-1 group-hover:text-terminal-amber transition-colors">
          [Mr. Dino] {isHappy ? '♥ rawr! ♥' : '• click me •'}
        </span>
      </div>

      {/* Retro Dialogue Box */}
      <div className="relative border border-terminal-amber/60 bg-black/60 rounded-md p-3 w-full h-full flex flex-col justify-between text-left shadow-[0_0_12px_rgba(255,176,0,0.1)]">
        <div className="text-terminal-amber font-bold text-xs sm:text-sm mb-1 flex items-center gap-2">
          <span>*bows politely* Welcome to Đạt&apos;s house, esteemed guest!</span>
        </div>
        <p className="text-terminal-amber/90 text-xs sm:text-sm leading-relaxed mb-2">
          I am <strong className="text-terminal-amber underline decoration-terminal-amber/50">Mr. Dino</strong>, your butler and guide in this cozy space.
          Here you can learn about Đạt&apos;s passion, life, story, &amp; hobbies.
        </p>
        <div className="text-[11px] sm:text-xs text-terminal-green/90 bg-terminal-dimGreen/30 border border-terminal-green/30 px-2 py-1 rounded">
          💡 <span className="text-gray-300">Quick start: Type</span> <code className="text-terminal-amber font-bold">&apos;motive&apos;</code> <span className="text-gray-300">to view story,</span> <code className="text-terminal-amber font-bold">&apos;play snake&apos;</code> <span className="text-gray-300">for a game, or</span> <code className="text-terminal-amber font-bold">&apos;help&apos;</code><span className="text-gray-300">.</span>
        </div>
      </div>
    </div>
  );
}
