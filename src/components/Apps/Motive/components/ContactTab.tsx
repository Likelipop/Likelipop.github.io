import React from 'react';
import { Mail, Phone, Linkedin, Github } from 'lucide-react';

export function ContactTab() {
  return (
    <div className="space-y-4 text-xs sm:text-sm">
      <div className="border border-terminal-green/40 p-4 bg-black/60">
        <div className="text-terminal-amber font-bold mb-3 text-sm">[ DIRECT CONTACT CHANNELS ]</div>
        <p className="text-gray-200 mb-4 leading-relaxed">
          Feel free to connect directly for internship opportunities, technical discussions, or collaboration inquiries.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <a
            href="mailto:verylikelipop@gmail.com"
            className="flex flex-col items-center justify-center p-3 border border-terminal-green/50 bg-black hover:bg-terminal-green/10 hover:border-terminal-green transition-all text-center group"
          >
            <Mail className="w-6 h-6 text-terminal-green group-hover:scale-110 transition-transform mb-1.5" />
            <span className="font-bold text-terminal-amber text-xs">Email</span>
            <span className="text-[11px] text-gray-300 group-hover:text-terminal-green break-all">verylikelipop@gmail.com</span>
          </a>

          <a
            href="tel:+84343959856"
            className="flex flex-col items-center justify-center p-3 border border-terminal-green/50 bg-black hover:bg-terminal-green/10 hover:border-terminal-green transition-all text-center group"
          >
            <Phone className="w-6 h-6 text-terminal-green group-hover:scale-110 transition-transform mb-1.5" />
            <span className="font-bold text-terminal-amber text-xs">Phone</span>
            <span className="text-[11px] text-gray-300 group-hover:text-terminal-green">(+84) 343 959 856</span>
          </a>

          <a
            href="https://www.linkedin.com/in/dat-tran-5aa0613ab"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center p-3 border border-terminal-green/50 bg-black hover:bg-terminal-green/10 hover:border-terminal-green transition-all text-center group"
          >
            <Linkedin className="w-6 h-6 text-terminal-green group-hover:scale-110 transition-transform mb-1.5" />
            <span className="font-bold text-terminal-amber text-xs">LinkedIn</span>
            <span className="text-[11px] text-gray-300 group-hover:text-terminal-green">dat-tran-5aa0613ab</span>
          </a>

          <a
            href="https://github.com/Likelipop"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center p-3 border border-terminal-green/50 bg-black hover:bg-terminal-green/10 hover:border-terminal-green transition-all text-center group"
          >
            <Github className="w-6 h-6 text-terminal-green group-hover:scale-110 transition-transform mb-1.5" />
            <span className="font-bold text-terminal-amber text-xs">GitHub</span>
            <span className="text-[11px] text-gray-300 group-hover:text-terminal-green">@Likelipop</span>
          </a>
        </div>
      </div>
    </div>
  );
}
