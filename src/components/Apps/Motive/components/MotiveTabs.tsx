import React from 'react';
import { TabType } from '../types';

interface MotiveTabsProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  projectCount: number;
}

export function MotiveTabs({ activeTab, setActiveTab, projectCount }: MotiveTabsProps) {
  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: '[ 1. OVERVIEW & VISION ]' },
    { id: 'projects', label: `[ 2. PROJECTS (${projectCount}) ]` },
    { id: 'education', label: '[ 3. EDUCATION ]' },
    { id: 'skills', label: '[ 4. SKILLS & CERTS ]' },
    { id: 'contact', label: '[ 5. CONNECT / CONTACT ]' }
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-4 text-xs font-bold border-b border-terminal-green/30 pb-3">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`px-3 py-1.5 transition-colors border ${
            activeTab === tab.id
              ? 'bg-terminal-green text-black border-terminal-green font-extrabold shadow-[0_0_8px_#00FF41]'
              : 'bg-black/60 text-emerald-300 border-terminal-green/40 hover:border-terminal-amber hover:text-terminal-amber'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
