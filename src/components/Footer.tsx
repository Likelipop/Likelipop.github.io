import React from "react";
import { PROFILE_DATA } from "@/data/profile";
import { Github, Linkedin, Mail, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-cyber-bg border-t border-cyber-border py-10 px-4 font-mono text-xs text-gray-400">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <p className="font-bold text-white text-sm mb-1">{PROFILE_DATA.name}</p>
          <p className="text-gray-500">
            Bachelor of Data Science & Computational Mathematics | HCMUS
          </p>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={PROFILE_DATA.github}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-cyber-card border border-cyber-border hover:border-cyan-400 text-gray-300 hover:text-cyan-400 transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href={PROFILE_DATA.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-cyber-card border border-cyber-border hover:border-purple-400 text-gray-300 hover:text-purple-400 transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${PROFILE_DATA.email}`}
            className="p-2 rounded-lg bg-cyber-card border border-cyber-border hover:border-emerald-400 text-gray-300 hover:text-emerald-400 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>

        <div className="text-gray-500 text-[11px] flex items-center justify-center gap-1">
          <span>Crafted with</span>
          <Heart className="w-3 h-3 text-red-500 fill-red-500 inline" />
          <span>Next.js + Python FastAPI on Vercel</span>
        </div>
      </div>
    </footer>
  );
};
