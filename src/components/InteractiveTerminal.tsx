"use client";

import React, { useState, useRef, useEffect } from "react";
import { PROFILE_DATA } from "@/data/profile";
import { Terminal, Send, Trash2, HelpCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface HistoryLog {
  command: string;
  output: React.ReactNode;
}

export const InteractiveTerminal: React.FC = () => {
  const router = useRouter();
  const [input, setInput] = useState<string>("");
  const [history, setHistory] = useState<HistoryLog[]>([
    {
      command: "welcome",
      output: (
        <div className="text-gray-300 space-y-1">
          <p className="text-emerald-400 font-bold">Welcome to Tran Tien Dat&apos;s Interactive Terminal v1.0.0</p>
          <p className="text-xs text-gray-400">Type <span className="text-cyan-400 font-bold">&apos;help&apos;</span> to see available commands or <span className="text-amber-400 font-bold">&apos;snake&apos;</span> to launch the arcade game!</p>
        </div>
      ),
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const handleCommand = (cmdStr: string) => {
    const trimmed = cmdStr.trim().toLowerCase();
    if (!trimmed) return;

    let outputContent: React.ReactNode;

    switch (trimmed) {
      case "help":
        outputContent = (
          <div className="space-y-1 text-xs">
            <p className="text-cyan-400 font-bold">AVAILABLE COMMANDS:</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-2 text-gray-300">
              <div><span className="text-emerald-400">story</span> - View Data-to-AI narrative</div>
              <div><span className="text-emerald-400">projects</span> - List all 5+ major projects</div>
              <div><span className="text-emerald-400">skills</span> - Display technical stack</div>
              <div><span className="text-emerald-400">education</span> - View HCMUS background</div>
              <div><span className="text-emerald-400">snake</span> - Launch Terminal Snake Game</div>
              <div><span className="text-emerald-400">contact</span> - Contact & Social links</div>
              <div><span className="text-emerald-400">clear</span> - Clear terminal logs</div>
            </div>
          </div>
        );
        break;

      case "story":
        outputContent = (
          <div className="text-xs space-y-2 text-gray-300">
            <p className="text-purple-400 font-bold">THE DATA-TO-AI STORY ARC:</p>
            <p>1. Data Engineering: Databricks, Dagster, PySpark, PostgreSQL</p>
            <p>2. Transformer Modeling: BERT, XLM-RoBERTa (93% F1), LoRA Fine-tuning</p>
            <p>3. AI Production Agents: ReadQues AI Platform powered by LangGraph & Vector Search</p>
          </div>
        );
        break;

      case "projects":
        outputContent = (
          <div className="text-xs space-y-2">
            <p className="text-cyan-400 font-bold">MAJOR PROJECTS:</p>
            {PROFILE_DATA.projects.map((p, idx) => (
              <div key={idx} className="pl-2 border-l-2 border-cyan-500/40">
                <p className="text-white font-bold">{p.title}</p>
                <p className="text-gray-400 text-[11px]">{p.subtitle}</p>
                <p className="text-emerald-400 text-[10px]">Stack: {p.techStack.join(", ")}</p>
              </div>
            ))}
          </div>
        );
        break;

      case "skills":
        outputContent = (
          <div className="text-xs space-y-1 text-gray-300">
            <p className="text-amber-400 font-bold">TECHNICAL SKILLS MATRIX:</p>
            <p><span className="text-cyan-400">Languages:</span> {PROFILE_DATA.skills.programming.join(", ")}</p>
            <p><span className="text-purple-400">AI / ML:</span> {PROFILE_DATA.skills.mlFrameworks.join(", ")}</p>
            <p><span className="text-emerald-400">Data Infra:</span> {PROFILE_DATA.skills.dataEngineering.join(", ")}</p>
            <p><span className="text-pink-400">Databases:</span> {PROFILE_DATA.skills.databases.join(", ")}</p>
          </div>
        );
        break;

      case "education":
        outputContent = (
          <div className="text-xs space-y-1 text-gray-300">
            <p className="text-white font-bold">{PROFILE_DATA.education[0].institution}</p>
            <p className="text-cyan-400">{PROFILE_DATA.education[0].degree} (GPA: {PROFILE_DATA.education[0].gpa})</p>
            <p className="text-gray-400">Relevant: {PROFILE_DATA.education[0].coursework.join(", ")}</p>
          </div>
        );
        break;

      case "snake":
        outputContent = (
          <div className="text-xs text-emerald-400 font-bold">
            Redirecting to Arcade Snake Game... 🕹️
          </div>
        );
        setTimeout(() => router.push("/arcade/snake"), 800);
        break;

      case "contact":
        outputContent = (
          <div className="text-xs space-y-1 text-gray-300">
            <p><span className="text-cyan-400">Email:</span> {PROFILE_DATA.email}</p>
            <p><span className="text-cyan-400">GitHub:</span> {PROFILE_DATA.github}</p>
            <p><span className="text-cyan-400">LinkedIn:</span> {PROFILE_DATA.linkedin}</p>
          </div>
        );
        break;

      case "clear":
        setHistory([]);
        setInput("");
        return;

      default:
        outputContent = (
          <div className="text-xs text-red-400">
            Command not recognized: &apos;{trimmed}&apos;. Type &apos;help&apos; for list of commands.
          </div>
        );
    }

    setHistory((prev) => [...prev, { command: cmdStr, output: outputContent }]);
    setInput("");
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-12 rounded-2xl bg-black/90 border border-cyber-border p-4 shadow-2xl backdrop-blur-xl font-mono">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-cyber-border/60 mb-4 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-gray-200">INTERACTIVE_CLI_SESSION</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCommand("help")}
            className="hover:text-cyan-400 flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" /> Help
          </button>
          <button
            onClick={() => handleCommand("clear")}
            className="hover:text-red-400 flex items-center gap-1 ml-2"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>

      {/* Terminal History Container */}
      <div className="min-h-[220px] max-h-[360px] overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-800">
        {history.map((log, i) => (
          <div key={i} className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-emerald-400 font-bold">likelipop@hcmus:~$</span>
              <span className="text-white font-semibold">{log.command}</span>
            </div>
            <div className="pl-4">{log.output}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Command Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCommand(input);
        }}
        className="flex items-center gap-2 mt-4 pt-3 border-t border-cyber-border/60"
      >
        <span className="text-emerald-400 text-xs font-bold">likelipop@hcmus:~$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type 'help', 'story', 'snake', 'skills'..."
          className="flex-1 bg-transparent text-xs text-cyan-300 font-mono outline-none placeholder:text-gray-600"
        />
        <button type="submit" className="p-1.5 rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30">
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
