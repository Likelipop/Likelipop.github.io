import React from 'react';
import { Sparkles } from 'lucide-react';

export function MotiveHeader() {
  return (
    <div className="border border-terminal-green/50 p-3 bg-black/80 shadow-[0_0_15px_rgba(0,255,65,0.15)] mb-4">
      <pre className="text-terminal-green font-bold text-[7.5px] sm:text-[9.5px] md:text-xs leading-none whitespace-pre overflow-x-auto text-shadow-glow">
{`╔══════════════════════════════════════════════════════════════════════════════════════════╗
║  ███╗   ███╗ ██████╗ ████████╗██╗██╗   ██╗███████╗    ██████╗  ██████╗ ███████╗          ║
║  ████╗ ████║██╔═══██╗╚══██╔══╝██║██║   ██║██╔════╝   ██╔═══██╗██╔════╝ ██╔════╝          ║
║  ██╔████╔██║██║   ██║   ██║   ██║██║   ██║█████╗     ██║   ██║╚█████╗  ███████╗          ║
║  ██║╚██╔╝██║██║   ██║   ██║   ██║╚██╗ ██╔╝██╔══╝     ██║   ██║ ╚═══██╗ ╚════██║          ║
║  ██║ ╚═╝ ██║╚██████╔╝   ██║   ██║ ╚████╔╝ ███████╗   ╚██████╔╝██████╔╝ ███████║          ║
║  ╚═╝     ╚═╝ ╚═════╝    ╚═╝   ╚═╝  ╚═══╝  ╚══════╝    ╚═════╝ ╚═════╝  ╚══════╝ v2.5.0   ║
╚══════════════════════════════════════════════════════════════════════════════════════════╝`}
      </pre>

      <div className="flex flex-wrap items-center justify-between text-xs text-terminal-amber mt-2 border-t border-terminal-green/30 pt-2 gap-2">
        <span className="font-bold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-terminal-green animate-pulse" />
          TRAN TIEN DAT // MACHINE LEARNING ENGINEER
        </span>
        <span className="text-emerald-400 text-[11px]">
          [ HCM CITY, VIETNAM • (+84) 343 959 856 ]
        </span>
      </div>
    </div>
  );
}
