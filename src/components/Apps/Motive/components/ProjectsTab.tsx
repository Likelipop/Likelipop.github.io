import React, { useState } from 'react';
import { Globe, Github, ExternalLink } from 'lucide-react';
import { Project, ProjectFilterType } from '../types';

interface ProjectsTabProps {
  projects: Project[];
}

export function ProjectsTab({ projects }: ProjectsTabProps) {
  const [projectFilter, setProjectFilter] = useState<ProjectFilterType>('all');

  const filteredProjects = projects.filter((p) => {
    if (projectFilter === 'ai') return p.category.includes('LLM') || p.category.includes('NLP') || p.category.includes('Vision');
    if (projectFilter === 'data') return p.category.includes('Data') || p.category.includes('Database');
    return true;
  });

  return (
    <div className="space-y-4 text-xs">
      {/* Sub-filter */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <span className="text-terminal-amber font-bold text-xs">[ FILTER BY DOMAIN ]:</span>
        <div className="flex gap-1.5 text-[11px]">
          <button
            onClick={() => setProjectFilter('all')}
            className={`px-2 py-0.5 border ${projectFilter === 'all' ? 'bg-terminal-green text-black font-bold' : 'text-gray-300 border-terminal-green/30'}`}
          >
            All ({projects.length})
          </button>
          <button
            onClick={() => setProjectFilter('ai')}
            className={`px-2 py-0.5 border ${projectFilter === 'ai' ? 'bg-terminal-green text-black font-bold' : 'text-gray-300 border-terminal-green/30'}`}
          >
            AI & NLP & Vision (3)
          </button>
          <button
            onClick={() => setProjectFilter('data')}
            className={`px-2 py-0.5 border ${projectFilter === 'data' ? 'bg-terminal-green text-black font-bold' : 'text-gray-300 border-terminal-green/30'}`}
          >
            Data Pipelines (2)
          </button>
        </div>
      </div>

      {filteredProjects.map((project, idx) => (
        <div key={idx} className="border border-terminal-green/40 p-4 bg-black/60 hover:border-terminal-green transition-all shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-terminal-green/30 pb-2 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-terminal-amber font-bold text-sm">
                  {project.title}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 bg-terminal-green/20 text-terminal-green border border-terminal-green/40 font-bold">
                  {project.status}
                </span>
              </div>
              <div className="text-emerald-400 text-xs mt-0.5">{project.tagline}</div>
            </div>

            <div className="flex items-center gap-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] px-2.5 py-1 bg-terminal-green text-black font-bold hover:bg-terminal-amber transition-colors"
                >
                  <Globe className="w-3 h-3" />
                  Live App
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] px-2 py-1 bg-terminal-green/10 hover:bg-terminal-green text-terminal-green hover:text-black border border-terminal-green/40 transition-colors font-bold"
                >
                  <Github className="w-3 h-3" />
                  Code
                </a>
              )}
            </div>
          </div>

          <p className="text-gray-200 mb-3 leading-relaxed">{project.description}</p>

          <div className="mb-3 space-y-1.5">
            <span className="text-terminal-amber font-bold text-[11px] block">Key Implementation Highlights:</span>
            {project.bulletPoints.map((point, pIdx) => (
              <div key={pIdx} className="text-gray-300 flex items-start gap-1.5 pl-2 leading-relaxed">
                <span className="text-terminal-green font-bold mt-0.5">›</span>
                <span>{point}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-terminal-green/20">
            {project.stack.map((tech, tIdx) => (
              <span key={tIdx} className="px-2 py-0.5 bg-black text-[10px] text-emerald-300 border border-terminal-green/30">
                {tech}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
