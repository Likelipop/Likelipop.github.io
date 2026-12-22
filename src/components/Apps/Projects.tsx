'use client';

import React from 'react';
import { FolderGit2 } from 'lucide-react';
import { PROJECTS } from './Motive/data/motiveData';
import { ProjectsTab } from './Motive/components/ProjectsTab';

export function ProjectsApp() {
  return (
    <div className="h-full flex flex-col font-mono text-emerald-300 bg-[#030303] overflow-y-auto p-3 sm:p-5 select-text">
      <div className="border border-terminal-green/50 p-3 bg-black/80 shadow-[0_0_15px_rgba(0,255,65,0.15)] mb-4">
        <div className="flex flex-wrap items-center justify-between text-xs text-terminal-amber gap-2">
          <span className="font-bold flex items-center gap-1.5">
            <FolderGit2 className="w-3.5 h-3.5 text-terminal-green" />
            TRAN TIEN DAT // PROJECTS
          </span>
          <span className="text-emerald-400 text-[11px]">
            [ {PROJECTS.length} PROJECTS • HCM CITY, VIETNAM ]
          </span>
        </div>
      </div>

      <ProjectsTab projects={PROJECTS} />
    </div>
  );
}

export default ProjectsApp;
