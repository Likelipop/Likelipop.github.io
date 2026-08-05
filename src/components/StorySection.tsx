"use client";

import React, { useState } from "react";
import { PROFILE_DATA } from "@/data/profile";
import { Database, Cpu, Bot, ArrowRight, ExternalLink, Sparkles, Code2, Layers, CheckCircle2, Compass } from "lucide-react";

export const StorySection: React.FC = () => {
  const [activeAct, setActiveAct] = useState<number>(0); // 0 = all, 1, 2, 3

  const acts = [
    {
      num: 1,
      title: "Act I: Data Pipelines & Ingestion",
      icon: Database,
      color: "from-cyan-500 to-blue-600",
      accent: "text-cyan-400",
      border: "border-cyan-500/30",
      description: "My journey started with data infrastructure. Learning how to capture, clean, and orchestrate raw data with Databricks, Dagster, and PySpark before any model could shine.",
    },
    {
      num: 2,
      title: "Act II: Transformers & Deep Learning",
      icon: Cpu,
      color: "from-purple-500 to-pink-600",
      accent: "text-purple-400",
      border: "border-purple-500/30",
      description: "Diving deeper into ML research. Fine-tuning BERT & XLM-RoBERTa models, experimenting with Vision Transformers (ViT), and benchmarking parameter-efficient LoRA adapters.",
    },
    {
      num: 3,
      title: "Act III: Production AI & LangGraph Agents",
      icon: Bot,
      color: "from-emerald-500 to-teal-600",
      accent: "text-emerald-400",
      border: "border-emerald-500/30",
      description: "Bringing AI into real-world products. Building full-stack web platforms with hybrid vector search (ChromaDB + BM25) and dynamic multi-agent LangGraph workflows.",
    },
  ];

  const filteredProjects = activeAct === 0 
    ? PROFILE_DATA.projects 
    : PROFILE_DATA.projects.filter(p => p.actNumber === activeAct);

  return (
    <section id="journey" className="w-full py-16 px-4 md:px-8 max-w-6xl mx-auto">
      {/* Section Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-4 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
          <Compass className="w-4 h-4 text-cyan-400 animate-spin-slow" />
          <span>MY ENGINEERING JOURNEY</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
          From <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400">Data Foundations</span> to <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Autonomous AI Agents</span>
        </h2>
        <p className="max-w-2xl mx-auto text-gray-300 text-sm md:text-base leading-relaxed">
          As a Data Science student at HCMUS, my journey naturally evolved from engineering clean data pipelines to training Transformer models and building production-ready AI agents. Here is how it all connects:
        </p>
      </div>

      {/* Act Progression Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {acts.map((act) => {
          const Icon = act.icon;
          const isSelected = activeAct === act.num;
          return (
            <div
              key={act.num}
              onClick={() => setActiveAct(isSelected ? 0 : act.num)}
              className={`cursor-pointer rounded-2xl p-6 transition-all duration-300 bg-cyber-card/80 border backdrop-blur-md relative overflow-hidden group hover:-translate-y-1 ${
                isSelected ? `${act.border} ring-1 ring-cyan-500/50 shadow-[0_0_25px_rgba(6,182,212,0.15)]` : "border-cyber-border hover:border-gray-700"
              }`}
            >
              {/* ASCII Header Decoration */}
              <div className="font-mono text-[10px] text-cyan-500/70 mb-2 select-none">
                +---[ CHAPTER_0{act.num} ]------------------+
              </div>

              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${act.color} text-white shadow-lg`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className={`font-bold font-mono text-base text-white group-hover:${act.accent} transition-colors`}>
                  {act.title}
                </h3>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed mb-4">
                {act.description}
              </p>

              <div className="flex items-center justify-between font-mono text-xs text-gray-400 pt-2 border-t border-cyber-border/50">
                <span>{PROFILE_DATA.projects.filter(p => p.actNumber === act.num).length} Projects</span>
                <span className={`flex items-center gap-1 font-semibold ${act.accent}`}>
                  {isSelected ? "Showing" : "Explore Chapter"} <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Projects List Timeline */}
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-cyber-border pb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h3 className="font-mono font-bold text-lg text-white">
              {activeAct === 0 ? "My Portfolio Projects" : `Filtered by Chapter ${activeAct}`}
            </h3>
          </div>
          {activeAct !== 0 && (
            <button
              onClick={() => setActiveAct(0)}
              className="text-xs font-mono text-cyan-400 hover:underline"
            >
              Reset Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-2xl bg-cyber-card border border-cyber-border p-6 md:p-8 hover:border-cyan-500/40 transition-all duration-300 relative group overflow-hidden"
            >
              {/* ASCII Corner Tag */}
              <div className="absolute top-3 right-4 font-mono text-[10px] text-gray-500 select-none hidden sm:block">
                ┌─[ {project.actName} ]─┐
              </div>

              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="inline-block font-mono text-xs px-2.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 mb-2">
                    {project.actName}
                  </div>
                  <h4 className="text-xl md:text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {project.title}
                  </h4>
                  <p className="text-xs md:text-sm text-gray-400 font-mono mt-1">
                    {project.subtitle}
                  </p>
                </div>

                {project.liveDemo && (
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-mono font-bold shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
                  >
                    <span>LIVE DEMO</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Personal Narrative Description Bullets */}
              <ul className="space-y-2.5 mb-6">
                {project.description.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs md:text-sm text-gray-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Tech Stack Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-cyber-border/60">
                <Code2 className="w-3.5 h-3.5 text-gray-400" />
                {project.techStack.map((tech, i) => (
                  <span
                    key={i}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-cyber-bg text-cyan-300 border border-cyber-border"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
