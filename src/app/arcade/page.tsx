import React from "react";
import Link from "next/link";
import { Gamepad2, Play, Sparkles, Trophy, PlusCircle, ArrowLeft } from "lucide-react";

export default function ArcadePage() {
  const games = [
    {
      id: "snake",
      title: "Terminal Snake ASCII",
      description: "Classic retro Snake game rendered in ASCII grid matrix. Features sound effects, speed levels, and Python API leaderboard.",
      status: "PLAYABLE NOW",
      color: "from-emerald-500 to-teal-600",
      accent: "text-emerald-400",
      border: "border-emerald-500/40",
      href: "/arcade/snake",
      disabled: false,
      icon: Gamepad2,
    },
    {
      id: "echoes-of-bloom",
      title: "Echoes of Bloom",
      description: "Traverse an expansive 300-tile world with a 1,000 HP mindful vitality pool. Sow sacred flora with randomized seeds, watch affirmations float as ethereal whispers, survive hazards, and trigger the Grand Daylight Victory Transformation.",
      status: "PLAYABLE NOW",
      color: "from-emerald-500 via-teal-600 to-purple-600",
      accent: "text-emerald-300",
      border: "border-purple-500/40",
      href: "/arcade/echoes-of-bloom",
      disabled: false,
      icon: Sparkles,
    },
    {
      id: "python-quiz",
      title: "AI & Data Code Quiz (Upcoming)",
      description: "Speed challenge quiz on Data Structures, Python, LangGraph & SQL. Test your technical knowledge against AI-generated questions.",
      status: "COMING SOON",
      color: "from-purple-600 to-indigo-600",
      accent: "text-purple-400",
      border: "border-purple-500/20",
      href: "#",
      disabled: true,
      icon: Sparkles,
    },
    {
      id: "data-puzzle",
      title: "Pipeline Data Flow Puzzle (Upcoming)",
      description: "Connect Dagster sensors, PySpark workers, and PostgreSQL sinks to fix broken data pipelines in real-time.",
      status: "COMING SOON",
      color: "from-cyan-600 to-blue-600",
      accent: "text-cyan-400",
      border: "border-cyan-500/20",
      href: "#",
      disabled: true,
      icon: PlusCircle,
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto py-12 px-4 md:px-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cyber-border pb-6">
        <div>
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400 hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span>ASCII Arcade Hub</span>
            <Gamepad2 className="w-8 h-8 text-emerald-400" />
          </h1>
          <p className="text-xs md:text-sm text-gray-400 font-mono mt-1">
            An organized collection of interactive mini-games for visitors. Play, relax & compete on the leaderboard!
          </p>
        </div>
      </div>

      {/* Games Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <div
              key={game.id}
              className={`rounded-2xl bg-cyber-card border p-6 flex flex-col justify-between transition-all duration-300 ${
                game.disabled
                  ? "border-cyber-border opacity-60"
                  : `${game.border} shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:-translate-y-1`
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${game.color} text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded ${
                      game.disabled
                        ? "bg-gray-800 text-gray-400"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    }`}
                  >
                    {game.status}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2">{game.title}</h3>
                <p className="text-xs text-gray-400 font-sans leading-relaxed mb-6">
                  {game.description}
                </p>
              </div>

              {game.disabled ? (
                <button
                  disabled
                  className="w-full py-2.5 rounded-xl bg-cyber-bg text-gray-500 text-xs font-bold border border-cyber-border cursor-not-allowed text-center"
                >
                  IN DEVELOPMENT
                </button>
              ) : (
                <Link
                  href={game.href}
                  className={`w-full py-3 rounded-xl bg-gradient-to-r ${game.color} text-white text-xs font-bold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform text-center`}
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>PLAY NOW</span>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
