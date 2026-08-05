"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RefreshCw, Eye, EyeOff, Sparkles, Monitor, Sliders } from "lucide-react";

interface AsciiVideoPlayerProps {
  videoSrc: string;
}

type ColorTheme = "cyan" | "green" | "amber" | "matrix" | "mono";
type DensityMode = "high" | "medium" | "low";

const DENSITY_PRESETS = {
  high: { fontWidth: 6, fontHeight: 10, ramp: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. " },
  medium: { fontWidth: 8, fontHeight: 14, ramp: "@#S%?*+;:,. " },
  low: { fontWidth: 12, fontHeight: 20, ramp: "#@:-. " },
};

const COLOR_CLASSES: Record<ColorTheme, { text: string; glow: string; border: string }> = {
  cyan: { text: "text-cyan-400", glow: "shadow-[0_0_20px_rgba(6,182,212,0.3)]", border: "border-cyan-500/40" },
  green: { text: "text-emerald-400", glow: "shadow-[0_0_20px_rgba(16,185,129,0.3)]", border: "border-emerald-500/40" },
  amber: { text: "text-amber-400", glow: "shadow-[0_0_20px_rgba(245,158,11,0.3)]", border: "border-amber-500/40" },
  matrix: { text: "text-green-500 animate-pulse-slow", glow: "shadow-[0_0_25px_rgba(34,197,94,0.4)]", border: "border-green-500/50" },
  mono: { text: "text-gray-200", glow: "shadow-[0_0_15px_rgba(255,255,255,0.2)]", border: "border-gray-600/40" },
};

export const AsciiVideoPlayer: React.FC<AsciiVideoPlayerProps> = ({ videoSrc }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const asciiPreRef = useRef<HTMLPreElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showOriginal, setShowOriginal] = useState<boolean>(false);
  const [colorTheme, setColorTheme] = useState<ColorTheme>("cyan");
  const [density, setDensity] = useState<DensityMode>("high");
  const [brightness, setBrightness] = useState<number>(1.2);
  const [fps, setFps] = useState<number>(0);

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

    const renderAsciiFrame = () => {
      if (!isSubscribed) return;

      if (video.paused || video.ended || !ctx) {
        animationFrameId.current = requestAnimationFrame(renderAsciiFrame);
        return;
      }

      const preset = DENSITY_PRESETS[density];
      
      // Calculate responsive width and height
      const targetWidth = Math.min(Math.floor(window.innerWidth / preset.fontWidth), 150);
      const targetHeight = Math.floor((targetWidth * (video.videoHeight || 9)) / (video.videoWidth || 16) * 0.55);

      if (targetWidth > 0 && targetHeight > 0) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
        const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const data = imgData.data;

        let asciiStr = "";
        const ramp = preset.ramp;
        const rampLen = ramp.length;

        for (let y = 0; y < targetHeight; y++) {
          for (let x = 0; x < targetWidth; x++) {
            const idx = (y * targetWidth + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Luminance formula with brightness adjustment
            let avg = (0.299 * r + 0.587 * g + 0.114 * b) * brightness;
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

      // Calculate FPS
      frameCountRef.current++;
      const now = performance.now();
      if (now - lastTimeRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      animationFrameId.current = requestAnimationFrame(renderAsciiFrame);
    };

    renderAsciiFrame();

    return () => {
      isSubscribed = false;
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [density, brightness]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const restartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const themeStyle = COLOR_CLASSES[colorTheme];

  return (
    <div className="relative w-full max-w-5xl mx-auto my-6 rounded-2xl bg-cyber-card/90 border border-cyber-border p-4 md:p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Top Bar / Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-cyber-border mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="font-mono text-xs text-gray-400 ml-2 flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
            ASCII_REALTIME_RENDERER.bin v2.4 [{fps} FPS]
          </span>
        </div>

        {/* Theme and Density Controls */}
        <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
          <span className="text-gray-400 flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-purple-400" /> Density:
          </span>
          {(["high", "medium", "low"] as DensityMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setDensity(mode)}
              className={`px-2 py-0.5 rounded uppercase font-semibold transition-all ${
                density === mode
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50"
                  : "bg-cyber-bg text-gray-400 hover:text-gray-200 border border-gray-800"
              }`}
            >
              {mode === "high" ? "Fine (Sharp)" : mode}
            </button>
          ))}

          <span className="text-gray-400 ml-2">Theme:</span>
          {(["cyan", "green", "amber", "matrix", "mono"] as ColorTheme[]).map((t) => (
            <button
              key={t}
              onClick={() => setColorTheme(t)}
              className={`px-2 py-0.5 rounded capitalize transition-all ${
                colorTheme === t
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/50"
                  : "bg-cyber-bg text-gray-400 hover:text-gray-200 border border-gray-800"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Main ASCII Screen Container */}
      <div
        className={`relative w-full aspect-video min-h-[300px] md:min-h-[420px] bg-black rounded-xl border ${themeStyle.border} ${themeStyle.glow} flex items-center justify-center overflow-hidden transition-all duration-300`}
      >
        {/* Hidden video tag feeding frames to Canvas */}
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            showOriginal ? "opacity-100 z-20" : "opacity-0 pointer-events-none"
          }`}
        />

        {/* ASCII Art Renderer Output */}
        <div className={`relative z-10 w-full h-full flex items-center justify-center p-2 overflow-hidden ${showOriginal ? "opacity-0" : "opacity-100"}`}>
          <pre
            ref={asciiPreRef}
            className={`font-mono text-[6px] xs:text-[7px] sm:text-[9px] md:text-[10px] leading-[0.85] tracking-tighter select-none whitespace-pre text-center ${themeStyle.text}`}
            style={{ fontVariantNumeric: "tabular-nums" }}
          />
        </div>

        {/* Ambient Overlay Grid & Scanline */}
        <div className="absolute inset-0 pointer-events-none z-30 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] opacity-30" />
      </div>

      {/* Control Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-4 text-xs font-mono text-gray-300">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-cyan/10 hover:bg-cyber-cyan/20 border border-cyan-500/40 text-cyan-300 transition-all active:scale-95"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? "PAUSE" : "PLAY"}
          </button>
          <button
            onClick={restartVideo}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-bg hover:bg-cyber-card border border-cyber-border text-gray-300 transition-all active:scale-95"
          >
            <RefreshCw className="w-4 h-4 text-purple-400" />
            RESTART
          </button>
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all active:scale-95 ${
              showOriginal
                ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                : "bg-cyber-bg border-cyber-border text-gray-300 hover:text-white"
            }`}
          >
            {showOriginal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showOriginal ? "HIDE RAW VIDEO" : "VIEW RAW VIDEO"}
          </button>
        </div>

        <div className="flex items-center gap-2 text-gray-400">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Real-time Canvas Lum-Sampling</span>
        </div>
      </div>
    </div>
  );
};
