import React from "react";
import { TerminalSnake } from "@/components/TerminalSnake";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SnakePage() {
  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-6">
      <div className="flex items-center justify-between border-b border-cyber-border pb-4 font-mono text-xs">
        <Link href="/arcade" className="inline-flex items-center gap-1.5 text-cyan-400 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Arcade Hub
        </Link>
        <span className="text-gray-400">ARCADE_GAME_ID: #001_SNAKE</span>
      </div>

      <TerminalSnake />
    </div>
  );
}
