"use client";

import React, { useEffect, useRef, useState } from "react";
import { Monitor, Eye, EyeOff, Sparkles, Sliders } from "lucide-react";

interface AsciiVideoBackgroundProps {
  videoSrc: string;
  children?: React.ReactNode;
}

type ColorTheme = "cyan" | "green" | "matrix" | "magenta" | "amber";

const MEDIUM_DENSITY_RAMP = "@#S%?*+;:,. ";

export const AsciiVideoBackground: React.FC<AsciiVideoBackgroundProps> = ({ videoSrc, children }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const asciiPreRef = useRef<HTMLPreElement | null>(null);

  const [colorTheme, setColorTheme] = useState<ColorTheme>("cyan");
  const [showRawVideo, setShowRawVideo] = useState<boolean>(false);
  const [contrast, setContrast] = useState<number>(1.4); // Enhanced contrast so ASCII video POPS
  const [fps, setFps] = useState<number>(30);

  const animationFrameId = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvasRef.current = canvas;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    let isSubscribed = true;
    let isReversing = false;

    const renderFrame = () => {
      if (!isSubscribed) return;

      if (ctx && video) {
        // Boomerang Logic: Reverse playback at video end for seamless infinite loop
        if (!isReversing && video.currentTime >= video.duration - 0.1) {
          isReversing = true;
          video.pause();
        } else if (isReversing && video.currentTime <= 0.1) {
          isReversing = false;
          video.play().catch(() => {});
        }

        if (isReversing) {
          video.currentTime = Math.max(0, video.currentTime - 0.033);
        }

        const fontW = 7;
        const fontH = 12;

        const containerW = window.innerWidth;
        const containerH = window.innerHeight;

        const targetWidth = Math.ceil(containerW / fontW) + 2;
        const targetHeight = Math.ceil(containerH / fontH) + 1;

        if (targetWidth > 0 && targetHeight > 0) {
          canvas.width = targetWidth;
          canvas.height = targetHeight;

          // Object-fit cover cropping calculation
          const vWidth = video.videoWidth || 1920;
          const vHeight = video.videoHeight || 1080;
          const videoAspect = vWidth / vHeight;
          const screenAspect = containerW / containerH;

          let sx = 0, sy = 0, sw = vWidth, sh = vHeight;
          if (videoAspect > screenAspect) {
            sw = vHeight * screenAspect;
            sx = (vWidth - sw) / 2;
          } else {
            sh = vWidth / screenAspect;
            sy = (vHeight - sh) / 2;
          }

          ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
          const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
          const data = imgData.data;

          let asciiStr = "";
          const ramp = MEDIUM_DENSITY_RAMP;
          const rampLen = ramp.length;

          for (let y = 0; y < targetHeight; y++) {
            for (let x = 0; x < targetWidth; x++) {
              const idx = (y * targetWidth + x) * 4;
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];

              // Luminance calculation with contrast boost
              let avg = (0.299 * r + 0.587 * g + 0.114 * b) * contrast;
              avg = Math.min(255, Math.max(0, avg));

              const charIdx = Math.floor((avg / 255) * (rampLen - 1));
              asciiStr += ramp[charIdx] || " ";
            }
            asciiStr += "\n";
          }

          if (asciiPreRef.current) {
            asciiPreRef.current.textContent = asciiStr;
          }
        }
      }

      frameCountRef.current++;
      const now = performance.now();
      if (now - lastTimeRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      animationFrameId.current = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => {
      isSubscribed = false;
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [contrast]);

  const colorStyles: Record<ColorTheme, { text: string; glow: string }> = {
    cyan: { text: "text-cyan-400 font-bold", glow: "drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]" },
    green: { text: "text-emerald-400 font-bold", glow: "drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]" },
    matrix: { text: "text-green-500 font-black", glow: "drop-shadow-[0_0_14px_rgba(34,197,94,0.9)]" },
    magenta: { text: "text-pink-500 font-bold", glow: "drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]" },
    amber: { text: "text-amber-400 font-bold", glow: "drop-shadow-[0_0_10px_rgba(245,158,11,0.8)]" },
  };

  const activeColor = colorStyles[colorTheme];

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-cyber-bg border-b border-cyber-border">
      {/* Raw Video Layer (Hidden by default) */}
      <video
        ref={videoRef}
        src={videoSrc}
        autoPlay
        loop
        muted
        playsInline
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          showRawVideo ? "opacity-60 z-0" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Vibrant ASCII Video Matrix Layer */}
      <div
        className={`absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden transition-opacity duration-500 ${
          showRawVideo ? "opacity-0" : "opacity-100"
        }`}
      >
        <pre
          ref={asciiPreRef}
          className={`font-mono text-[7px] sm:text-[9px] md:text-[11px] leading-[0.85] tracking-tighter select-none whitespace-pre text-center ${activeColor.text} ${activeColor.glow}`}
          style={{ fontVariantNumeric: "tabular-nums" }}
        />
      </div>

      {/* Subtle Vignette Overlay to let ASCII POP while keeping readability */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-b from-cyber-bg/75 via-transparent to-cyber-bg/90" />
      <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_40%,#080a0f_95%)]" />

      {/* Interactive ASCII Customizer Control Bar (Top Right) */}
      <div className="absolute top-4 right-4 md:right-8 z-30 flex items-center gap-3 font-mono text-xs bg-cyber-card/90 border border-cyan-500/50 backdrop-blur-xl px-3.5 py-2 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)]">
        <div className="flex items-center gap-2 border-r border-cyber-border pr-3">
          <Monitor className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="text-[10px] hidden sm:inline text-gray-200">ASCII_VIDEO</span>
          <span className="text-[10px] text-emerald-400 font-bold">[{fps} FPS]</span>
        </div>

        {/* Contrast Boost Slider */}
        <div className="hidden md:flex items-center gap-1.5 border-r border-cyber-border pr-3 text-[10px] text-gray-300">
          <Sliders className="w-3.5 h-3.5 text-purple-400" />
          <span>Glow:</span>
          <button
            onClick={() => setContrast(contrast === 1.4 ? 2.0 : contrast === 2.0 ? 1.0 : 1.4)}
            className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40"
          >
            {contrast === 1.4 ? "VIBRANT" : contrast === 2.0 ? "MAX NEON" : "NORMAL"}
          </button>
        </div>

        {/* Palette Selector */}
        <div className="flex items-center gap-1.5">
          {(["cyan", "green", "matrix", "magenta", "amber"] as ColorTheme[]).map((theme) => (
            <button
              key={theme}
              onClick={() => setColorTheme(theme)}
              className={`w-4 h-4 rounded-full transition-transform ${
                theme === "cyan"
                  ? "bg-cyan-400"
                  : theme === "green"
                  ? "bg-emerald-400"
                  : theme === "matrix"
                  ? "bg-green-500 animate-pulse"
                  : theme === "magenta"
                  ? "bg-pink-500"
                  : "bg-amber-400"
              } ${colorTheme === theme ? "scale-125 ring-2 ring-white shadow-lg" : "opacity-60 hover:opacity-100"}`}
              title={`ASCII Theme: ${theme}`}
            />
          ))}
        </div>

        <button
          onClick={() => setShowRawVideo(!showRawVideo)}
          className="ml-1 pl-2 border-l border-cyber-border text-gray-300 hover:text-white flex items-center gap-1 text-[11px]"
        >
          {showRawVideo ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5 text-cyan-400" />}
          <span className="hidden md:inline">{showRawVideo ? "ASCII" : "RAW"}</span>
        </button>
      </div>

      {/* Main Foreground Content */}
      <div className="relative z-20 w-full max-w-6xl mx-auto px-4 md:px-8 pt-16 pb-20 flex-1 flex flex-col justify-center">
        {children}
      </div>

      {/* Ticker Bar */}
      <div className="relative z-20 w-full bg-cyber-card/95 border-t border-cyan-500/30 backdrop-blur-xl py-2.5 px-4 md:px-8 font-mono text-[11px] text-gray-300 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
          <span className="text-cyan-400 font-bold shrink-0">BOOMERANG ASCII ENGINE</span>
          <span className="text-gray-600">|</span>
          <span className="truncate text-gray-200">
            TRAN TIEN DAT // HCMUS DATA SCIENCE & MATH &apos;26
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-xs text-gray-400">
          <span>FPS: <strong className="text-cyan-400">{fps}</strong></span>
          <span>MODE: <strong className="text-pink-400">BOOMERANG 1-N-1</strong></span>
          <span>DENSITY: <strong className="text-emerald-400">MEDIUM MATRIX</strong></span>
        </div>
      </div>
    </div>
  );
};
