import React from 'react';
import { Layers } from 'lucide-react';
import { SkillGroup } from '../types';

interface SkillsTabProps {
  skillGroups: SkillGroup[];
}

export function SkillsTab({ skillGroups }: SkillsTabProps) {
  return (
    <div className="space-y-4 text-xs">
      <div className="border border-terminal-green/40 p-4 bg-black/60">
        <div className="text-terminal-amber font-bold mb-3 text-sm">[ SKILLS & CERTIFICATIONS ]</div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="border border-terminal-green/30 p-3 bg-black/50 space-y-2">
              <div className="text-terminal-amber font-bold text-xs border-b border-terminal-green/20 pb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-terminal-green" />
                {group.title}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {group.items.map((item, iIdx) => (
                  <span
                    key={iIdx}
                    className="px-2 py-1 bg-black text-[11px] text-emerald-300 border border-terminal-green/40 hover:border-terminal-amber hover:text-terminal-amber transition-colors"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
