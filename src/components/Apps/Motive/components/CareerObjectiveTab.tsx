import React from 'react';
import { Brain, Eye, Database } from 'lucide-react';

export function CareerObjectiveTab() {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="border border-terminal-green/40 p-4 bg-black/60 relative">
        <div className="absolute -top-2.5 left-4 bg-[#030303] px-2 text-terminal-amber text-xs font-bold">
          [ OVERVIEW & VISION ]
        </div>
        <p className="leading-relaxed text-gray-100 mt-1">
          Data Science & Computational Mathematics undergraduate with a rigorous mathematical background and strong foundation in <span className="text-terminal-amber font-bold">Algorithms, LLMs, and Python</span>. Passionate about exploring AI technologies, building robust data pipelines that feed models, and transforming them into practical AI solutions through iterative experimentation.
        </p>
      </div>

      <div className="border border-terminal-green/40 p-4 bg-black/60">
        <div className="text-terminal-amber font-bold mb-3 text-sm">[ KEY PILLARS ]</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="border border-terminal-green/20 p-3 bg-black/40 space-y-1">
            <div className="text-terminal-amber font-bold flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-terminal-green" />
              01. AI & Agent Workflows
            </div>
            <p className="text-[11px] text-gray-300 leading-normal">
              Building graph-based agent workflows with LangGraph, prompt engineering, and hybrid semantic search (BM25 + ChromaDB).
            </p>
          </div>

          <div className="border border-terminal-green/20 p-3 bg-black/40 space-y-1">
            <div className="text-terminal-amber font-bold flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-terminal-green" />
              02. Model Tuning & Classical ML
            </div>
            <p className="text-[11px] text-gray-300 leading-normal">
              Fine-tuning NLP transformers with LoRA (PyTorch/HuggingFace), classical ML with scikit-learn, and model quantization.
            </p>
          </div>

          <div className="border border-terminal-green/20 p-3 bg-black/40 space-y-1">
            <div className="text-terminal-amber font-bold flex items-center gap-1.5">
              <Database className="w-4 h-4 text-terminal-green" />
              03. Data Pipelines for AI
            </div>
            <p className="text-[11px] text-gray-300 leading-normal">
              Constructing reliable ETL/ELT pipelines with Databricks, Dagster, and SQL databases to feed real-time AI/ML engines.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
