import React, { useState } from 'react';
import { Layers, Sparkles, CheckCircle2, BookOpen, Award, Filter } from 'lucide-react';
import { SkillGroup, SkillItem, SkillTier } from '../types';

interface SkillsTabProps {
  skillGroups: SkillGroup[];
}

export function SkillsTab({ skillGroups }: SkillsTabProps) {
  const [activeTierFilter, setActiveTierFilter] = useState<SkillTier | 'all'>('all');

  const normalizeItem = (item: string | SkillItem): SkillItem => {
    if (typeof item === 'string') {
      return { name: item, tier: 'foundational' };
    }
    return item;
  };

  // Count totals across tiers
  const allItems = skillGroups.flatMap(g => g.items.map(normalizeItem));
  const proficientCount = allItems.filter(i => i.tier === 'proficient').length;
  const competentCount = allItems.filter(i => i.tier === 'competent').length;
  const foundationalCount = allItems.filter(i => i.tier === 'foundational').length;
  const certCount = allItems.filter(i => i.tier === 'certification').length;

  return (
    <div className="space-y-4 text-xs font-mono">
      <div className="border border-terminal-green/40 p-4 bg-black/70 rounded-sm shadow-[0_0_15px_rgba(16,185,129,0.08)]">
        {/* Title Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-terminal-green/30">
          <div className="text-terminal-amber font-bold text-sm tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-terminal-green" />
            <span>[ SKILLS &amp; PROFICIENCY MATRIX ]</span>
          </div>
          <span className="text-[11px] text-gray-400">
            Categorized by practical hands-on experience &amp; depth
          </span>
        </div>

        {/* Tier Legend & Interactive Filter Bar */}
        <div className="mb-4 p-2.5 bg-slate-950/80 border border-slate-800 rounded flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-[11px] text-gray-400 mr-1 shrink-0">
            <Filter className="w-3 h-3 text-terminal-green" />
            <span className="font-bold">Filter Level:</span>
          </div>

          <button
            onClick={() => setActiveTierFilter('all')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-all cursor-pointer ${
              activeTierFilter === 'all'
                ? 'bg-terminal-green/20 border-terminal-green text-terminal-green shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                : 'bg-black/50 border-slate-700 text-gray-400 hover:text-gray-200'
            }`}
          >
            All ({allItems.length})
          </button>

          <button
            onClick={() => setActiveTierFilter('proficient')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTierFilter === 'proficient'
                ? 'bg-emerald-950 border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                : 'bg-black/50 border-emerald-900/60 text-emerald-400/80 hover:text-emerald-300'
            }`}
            title="Proficient: Learned, repeated practices & proactively applied throughout university coursework + course projects + self-driven personal projects"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>Proficient ({proficientCount})</span>
          </button>

          <button
            onClick={() => setActiveTierFilter('competent')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTierFilter === 'competent'
                ? 'bg-cyan-950 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                : 'bg-black/50 border-cyan-900/60 text-cyan-400/80 hover:text-cyan-300'
            }`}
            title="Competent: Learned & practiced within university coursework + teamwork course projects"
          >
            <CheckCircle2 className="w-3 h-3 text-cyan-400" />
            <span>Competent ({competentCount})</span>
          </button>

          <button
            onClick={() => setActiveTierFilter('foundational')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTierFilter === 'foundational'
                ? 'bg-slate-900 border-slate-400 text-slate-200 shadow-[0_0_8px_rgba(148,163,184,0.3)]'
                : 'bg-black/50 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Theory & Tutorials: Conceptual study, academic theory & guided tutorial implementations"
          >
            <BookOpen className="w-3 h-3 text-slate-400" />
            <span>Theory &amp; Tutorials ({foundationalCount})</span>
          </button>

          {certCount > 0 && (
            <button
              onClick={() => setActiveTierFilter('certification')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTierFilter === 'certification'
                  ? 'bg-amber-950 border-amber-400 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : 'bg-black/50 border-amber-900/60 text-amber-400/80 hover:text-amber-300'
              }`}
            >
              <Award className="w-3 h-3 text-amber-400" />
              <span>Certifications ({certCount})</span>
            </button>
          )}
        </div>

        {/* Skill Groups Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {skillGroups.map((group, idx) => {
            const rawNormalized = group.items.map(normalizeItem);
            const visibleItems = activeTierFilter === 'all'
              ? rawNormalized
              : rawNormalized.filter(item => item.tier === activeTierFilter);

            if (visibleItems.length === 0 && activeTierFilter !== 'all') {
              return null;
            }

            return (
              <div key={idx} className="border border-terminal-green/30 p-3.5 bg-black/60 rounded-sm space-y-2.5 hover:border-terminal-green/50 transition-colors">
                <div className="text-terminal-amber font-bold text-xs border-b border-terminal-green/20 pb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-terminal-green" />
                    {group.title}
                  </span>
                  <span className="text-[10px] text-gray-500 font-normal">
                    {visibleItems.length} {visibleItems.length === 1 ? 'skill' : 'skills'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {visibleItems.map((item, iIdx) => {
                    if (item.tier === 'proficient') {
                      return (
                        <span
                          key={iIdx}
                          className="px-2.5 py-1.5 bg-emerald-950/70 text-xs font-bold text-emerald-200 border-2 border-emerald-400/80 rounded shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:border-emerald-300 hover:text-white transition-all flex items-center gap-1.5 group cursor-default"
                          title="Proficient: Learned, repeated practices & proactively applied throughout coursework + course projects + self-driven personal projects"
                        >
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34D399]" />
                          <span>{item.name}</span>
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1 py-0.2 rounded border border-emerald-400/40">
                            PROFICIENT
                          </span>
                        </span>
                      );
                    }

                    if (item.tier === 'competent') {
                      return (
                        <span
                          key={iIdx}
                          className="px-2 py-1 bg-cyan-950/50 text-[11px] font-semibold text-cyan-200 border border-cyan-400/60 rounded hover:border-cyan-300 hover:text-white transition-all flex items-center gap-1.5 cursor-default"
                          title="Competent: Learned & practiced within university coursework + teamwork course projects"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                          <span>{item.name}</span>
                          <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-1 py-0.2 rounded border border-cyan-400/30">
                            COMPETENT
                          </span>
                        </span>
                      );
                    }

                    if (item.tier === 'certification') {
                      return (
                        <span
                          key={iIdx}
                          className="px-2.5 py-1 bg-amber-950/60 text-[11px] font-semibold text-amber-200 border border-amber-400/70 rounded shadow-[0_0_8px_rgba(245,158,11,0.2)] hover:border-amber-300 transition-all flex items-center gap-1.5 cursor-default"
                        >
                          <Award className="w-3 h-3 text-amber-400" />
                          <span>{item.name}</span>
                        </span>
                      );
                    }

                    // Foundational (Theory & Tutorials)
                    return (
                      <span
                        key={iIdx}
                        className="px-2 py-1 bg-slate-950 text-[11px] text-gray-300 border border-slate-700/80 rounded hover:border-slate-500 hover:text-slate-100 transition-colors flex items-center gap-1.5 cursor-default"
                        title="Theory & Tutorials: Conceptual study, academic theory & guided tutorial implementations"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                        <span>{item.name}</span>
                        <span className="text-[9px] text-slate-400 bg-slate-800/80 px-1 py-0.2 rounded">
                          TUTORIALS
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
