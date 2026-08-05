"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Trophy, RefreshCw, Volume2, VolumeX, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, Gamepad2 } from "lucide-react";

interface LeaderboardItem {
  player: string;
  score: number;
  date: string;
}

const BOARD_WIDTH = 30;
const BOARD_HEIGHT = 20;
const INITIAL_SPEED = 120;

export const TerminalSnake: React.FC = () => {
  const [snake, setSnake] = useState<{ x: number; y: number }[]>([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ]);
  const [food, setFood] = useState<{ x: number; y: number }>({ x: 20, y: 10 });
  const [direction, setDirection] = useState<"UP" | "DOWN" | "LEFT" | "RIGHT">("RIGHT");
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [playerName, setPlayerName] = useState<string>("Player_1");
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const directionRef = useRef(direction);
  directionRef.current = direction;

  // Web Audio Synthesizer for retro beep sounds
  const playBeep = useCallback((freq: number, type: OscillatorType = "sine", duration: number = 0.08) => {
    if (isMuted) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors
    }
  }, [isMuted]);

  // Fetch Leaderboard
  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/snake/leaderboard");
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data.leaderboard || []);
      }
    } catch {
      // Fallback local leaderboard
      setLeaderboard([
        { player: "Dat_Tran (Owner)", score: 350, date: "2026-08-05" },
        { player: "CyberSnake", score: 280, date: "2026-08-04" },
        { player: "ByteHunter", score: 190, date: "2026-08-03" },
      ]);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const generateFood = useCallback((currentSnake: { x: number; y: number }[]) => {
    let newFood: { x: number; y: number } = { x: 0, y: 0 };
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * BOARD_WIDTH),
        y: Math.floor(Math.random() * BOARD_HEIGHT),
      };
      // Ensure food doesn't spawn on snake
      const onSnake = currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const startGame = () => {
    const initSnake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    setSnake(initSnake);
    setFood(generateFood(initSnake));
    setDirection("RIGHT");
    setIsGameOver(false);
    setIsGameStarted(true);
    setScore(0);
    playBeep(440, "square", 0.15);
  };

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!isGameStarted || isGameOver) return;
    const currentDir = directionRef.current;

    switch (e.key) {
      case "ArrowUp":
      case "w":
      case "W":
        if (currentDir !== "DOWN") setDirection("UP");
        break;
      case "ArrowDown":
      case "s":
      case "S":
        if (currentDir !== "UP") setDirection("DOWN");
        break;
      case "ArrowLeft":
      case "a":
      case "A":
        if (currentDir !== "RIGHT") setDirection("LEFT");
        break;
      case "ArrowRight":
      case "d":
      case "D":
        if (currentDir !== "LEFT") setDirection("RIGHT");
        break;
    }
  }, [isGameStarted, isGameOver]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  // Main Game Loop
  useEffect(() => {
    if (!isGameStarted || isGameOver) return;

    const moveInterval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = { ...prevSnake[0] };

        switch (directionRef.current) {
          case "UP":
            head.y -= 1;
            break;
          case "DOWN":
            head.y += 1;
            break;
          case "LEFT":
            head.x -= 1;
            break;
          case "RIGHT":
            head.x += 1;
            break;
        }

        // Check wall collision
        if (head.x < 0 || head.x >= BOARD_WIDTH || head.y < 0 || head.y >= BOARD_HEIGHT) {
          setIsGameOver(true);
          playBeep(150, "sawtooth", 0.3);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((seg) => seg.x === head.x && seg.y === head.y)) {
          setIsGameOver(true);
          playBeep(150, "sawtooth", 0.3);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check food collision
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > highScore) setHighScore(nextScore);
            return nextScore;
          });
          setFood(generateFood(newSnake));
          playBeep(880, "sine", 0.1);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10));

    return () => clearInterval(moveInterval);
  }, [isGameStarted, isGameOver, food, score, highScore, generateFood, playBeep]);

  // Score Submit Handler
  const submitScoreHandler = async () => {
    if (!playerName.trim() || score <= 0) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/snake/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player: playerName, score }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data.leaderboard || []);
      }
    } catch {
      // Add local
      setLeaderboard((prev) => [
        { player: playerName, score, date: "Today" },
        ...prev,
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 bg-cyber-card rounded-2xl border border-cyber-border backdrop-blur-xl shadow-2xl">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-cyber-border mb-6">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-bold font-mono text-white">TERMINAL_SNAKE.exe</h2>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
            ASCII ARCADE
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono text-sm">
          <div className="text-gray-300">
            SCORE: <span className="text-cyan-400 font-bold">{score}</span>
          </div>
          <div className="text-gray-300">
            BEST: <span className="text-amber-400 font-bold">{highScore}</span>
          </div>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-lg bg-cyber-bg border border-cyber-border text-gray-400 hover:text-white"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Game Canvas Board */}
        <div className="lg:col-span-2 flex flex-col items-center">
          <div className="relative border-2 border-emerald-500/40 rounded-xl bg-black/90 p-2 shadow-[0_0_20px_rgba(16,185,129,0.2)] overflow-hidden w-full max-w-[500px]">
            {/* Start Screen Overlay */}
            {!isGameStarted && (
              <div className="absolute inset-0 z-20 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                <div className="font-mono text-xs text-emerald-400 mb-2 animate-pulse">
                  +-----------------------------------+<br />
                  | READY PLAYER ONE | ASCII ARCADE  |<br />
                  +-----------------------------------+
                </div>
                <h3 className="text-2xl font-bold font-mono text-white mb-2">ASCII TERMINAL SNAKE</h3>
                <p className="text-xs text-gray-400 max-w-xs mb-6 font-mono">
                  Use WASD or Arrow Keys to navigate. Eat the ASCII glowing food <span className="text-amber-400 font-bold">★</span> to grow!
                </p>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-mono font-bold shadow-lg shadow-emerald-500/30 hover:scale-105 transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  START GAME
                </button>
              </div>
            )}

            {/* Game Over Overlay */}
            {isGameOver && (
              <div className="absolute inset-0 z-20 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                <div className="text-red-500 font-mono text-xl font-extrabold mb-2 animate-pulse">
                  [ GAME OVER ]
                </div>
                <p className="text-sm font-mono text-gray-300 mb-4">
                  Final Score: <span className="text-cyan-400 font-bold">{score}</span>
                </p>

                {/* Score Submission Form */}
                <div className="w-full max-w-xs space-y-3 mb-4">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Enter player name"
                    className="w-full px-3 py-2 rounded bg-cyber-bg border border-cyber-border text-white text-xs font-mono text-center focus:border-cyan-400 outline-none"
                  />
                  <button
                    onClick={submitScoreHandler}
                    disabled={isSubmitting}
                    className="w-full py-2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold hover:bg-cyan-500/30 transition-all"
                  >
                    {isSubmitting ? "Submitting..." : "Submit to Leaderboard"}
                  </button>
                </div>

                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-mono text-xs font-bold hover:bg-emerald-600 transition-all"
                >
                  <RefreshCw className="w-4 h-4" /> PLAY AGAIN
                </button>
              </div>
            )}

            {/* Grid Matrix Rendering */}
            <div
              className="grid gap-0 font-mono text-center select-none"
              style={{
                gridTemplateColumns: `repeat(${BOARD_WIDTH}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: BOARD_HEIGHT }).map((_, r) =>
                Array.from({ length: BOARD_WIDTH }).map((_, c) => {
                  const isHead = snake[0].x === c && snake[0].y === r;
                  const isSnakeBody = snake.slice(1).some((s) => s.x === c && s.y === r);
                  const isFoodCell = food.x === c && food.y === r;

                  return (
                    <div
                      key={`${r}-${c}`}
                      className="aspect-square text-[10px] sm:text-[12px] flex items-center justify-center font-bold"
                    >
                      {isHead ? (
                        <span className="text-emerald-300 font-extrabold animate-pulse">@</span>
                      ) : isSnakeBody ? (
                        <span className="text-emerald-500">o</span>
                      ) : isFoodCell ? (
                        <span className="text-amber-400 font-extrabold animate-bounce">★</span>
                      ) : (
                        <span className="text-gray-800/40">.</span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Virtual Mobile D-Pad */}
          <div className="mt-6 md:hidden flex flex-col items-center gap-2">
            <button
              onClick={() => directionRef.current !== "DOWN" && setDirection("UP")}
              className="p-3 rounded-lg bg-cyber-bg border border-cyber-border text-gray-300 active:bg-cyan-500/20"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div className="flex gap-4">
              <button
                onClick={() => directionRef.current !== "RIGHT" && setDirection("LEFT")}
                className="p-3 rounded-lg bg-cyber-bg border border-cyber-border text-gray-300 active:bg-cyan-500/20"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => directionRef.current !== "LEFT" && setDirection("RIGHT")}
                className="p-3 rounded-lg bg-cyber-bg border border-cyber-border text-gray-300 active:bg-cyan-500/20"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <button
              onClick={() => directionRef.current !== "UP" && setDirection("DOWN")}
              className="p-3 rounded-lg bg-cyber-bg border border-cyber-border text-gray-300 active:bg-cyan-500/20"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Arcade Leaderboard Sidebar */}
        <div className="bg-cyber-bg rounded-xl border border-cyber-border p-4 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-cyber-border text-amber-400">
            <Trophy className="w-5 h-5" />
            <h3 className="font-mono font-bold text-sm text-white">ARCADE LEADERBOARD</h3>
          </div>

          <div className="space-y-2 font-mono text-xs overflow-y-auto max-h-[360px] pr-1">
            {leaderboard.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No scores yet. Be the first!</p>
            ) : (
              leaderboard.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-2 rounded ${
                    idx === 0
                      ? "bg-amber-500/10 border border-amber-500/30 text-amber-300"
                      : "bg-cyber-card text-gray-300 border border-cyber-border/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-500 w-4">{idx + 1}.</span>
                    <span className="font-semibold truncate max-w-[110px]">{item.player}</span>
                  </div>
                  <span className="font-bold text-cyan-400">{item.score} pts</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
