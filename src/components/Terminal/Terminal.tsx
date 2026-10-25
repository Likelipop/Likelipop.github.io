'use client';

import React, { useState, useRef, useEffect } from 'react';
import { CommandLine } from './CommandLine';
import { Output, OutputItem } from './Output';
import { WindowSplitter } from './WindowSplitter';
import { parseCommand } from '@/lib/os/commandParser';
import SnakeGame from '@/components/Games/Snake';
import { MotiveApp } from '@/components/Apps/Motive';
import { BlogApp } from '@/components/Apps/BlogApp';
import { MrDino } from './MrDino';
import { PrincessWidget } from './PrincessWidget';
import { EchoesOfBloomGame } from '@/components/EchoesOfBloom/EchoesOfBloomGame';
import { BookOpen, ExternalLink, Github, Linkedin, Mail, Play, Sparkles } from 'lucide-react';

import { FileNode, getNodeAtPath } from '@/lib/os/fileSystem';

interface TerminalProps {
  initialVFS?: FileNode;
}

export function Terminal({ initialVFS }: TerminalProps) {
  const [cwd, setCwd] = useState<string[]>([]);
  const [history, setHistory] = useState<OutputItem[]>([]);
  const [activeSplit, setActiveSplit] = useState<{ id: string, title: string } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  const getCwdString = () => {
    return '~' + (cwd.length > 0 ? '/' + cwd.join('/') : '');
  };

  const handleCommand = async (cmdStr: string) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) {
      setHistory(prev => [...prev, { id: Date.now().toString(), type: 'input', content: '', path: getCwdString() }]);
      return;
    }

    const inputItem: OutputItem = {
      id: Date.now().toString() + '-in',
      type: 'input',
      content: trimmed,
      path: getCwdString()
    };

    setHistory(prev => [...prev, inputItem]);

    const result = parseCommand(trimmed, cwd, initialVFS);

    if (result.clear) {
      setHistory([]);
      return;
    }

    // Server-side asynchronous vault authentication with graceful client fallback
    if (result.vaultAuthKey) {
      try {
        const res = await fetch('/api/vault/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: result.vaultAuthKey })
        });
        const data = await res.json();
        if (data.success && data.token) {
          const successOut: OutputItem = {
            id: Date.now().toString() + '-out',
            type: 'output',
            content: `🔓 <span class="text-terminal-green font-bold">[VAULT ACCESS GRANTED]</span> Master identity verified. Session token established.\n🚀 Opening Blog Authoring &amp; Vault Studio...`
          };
          setHistory(prev => [...prev, successOut]);
          setActiveSplit({
            id: `blog:vault:${encodeURIComponent(data.token)}`,
            title: '🔐 Blog Vault // Authoring Studio'
          });
          return;
        }
      } catch (err: any) {
        console.warn('Backend vault auth endpoint unavailable, falling back to local verification:', err);
      }

      // Graceful client-side fallback if backend is offline or misrouted
      if (result.vaultAuthKey.trim() === 'master 178178') {
        const fallbackToken = 'vault_master_verified_session';
        const successOut: OutputItem = {
          id: Date.now().toString() + '-out',
          type: 'output',
          content: `🔓 <span class="text-terminal-green font-bold">[VAULT ACCESS GRANTED]</span> Master identity verified. Vault session established.\n🚀 Opening Blog Authoring &amp; Vault Studio...`
        };
        setHistory(prev => [...prev, successOut]);
        setActiveSplit({
          id: `blog:vault:${encodeURIComponent(fallbackToken)}`,
          title: '🔐 Blog Vault // Authoring Studio'
        });
        return;
      }

      const failOut: OutputItem = {
        id: Date.now().toString() + '-out',
        type: 'output',
        content: `❌ <span class="text-rose-400 font-bold">[VAULT ACCESS DENIED]</span> Master passphrase verification failed. Access denied.`
      };
      setHistory(prev => [...prev, failOut]);
      return;
    }

    if (result.openSplit) {
      let title = result.openSplit;
      if (title === 'motive') {
        title = 'Motive OS // Projects & Vision';
      } else if (title === 'blog') {
        title = 'Blog // Stories & Reflections';
      } else if (title.startsWith('blog:vault')) {
        title = '🔐 Blog Vault // Authoring Studio';
      } else if (title.startsWith('blog:')) {
        const artName = title.replace('blog:', '');
        title = `Blog // ${artName}`;
      } else if (title === 'snake') {
        title = 'Snake Arcade Game';
      } else if (title === 'bloom' || title === 'echoes-of-bloom') {
        title = 'Echoes of Bloom // Void Forest';
      }
      
      setActiveSplit({ id: result.openSplit, title });
    }

    if (result.output) {
      if (result.output.startsWith('CWD_CHANGE:')) {
        const newPath = JSON.parse(result.output.replace('CWD_CHANGE:', ''));
        setCwd(newPath);
      } else {
        const outputItem: OutputItem = {
          id: Date.now().toString() + '-out',
          type: 'output',
          content: result.output
        };
        setHistory(prev => [...prev, outputItem]);
      }
    }
  };

  const renderSideContent = () => {
    if (!activeSplit) return null;

    if (activeSplit.id === 'motive') {
      return <MotiveApp />;
    }

    if (activeSplit.id === 'snake') {
      return <SnakeGame />;
    }

    if (activeSplit.id === 'bloom' || activeSplit.id === 'echoes-of-bloom') {
      return <EchoesOfBloomGame inSplitView={true} />;
    }

    if (activeSplit.id.startsWith('blog:vault')) {
      const parts = activeSplit.id.split(':');
      const secretKey = parts[2] ? decodeURIComponent(parts[2]) : '';
      return <BlogApp vfs={initialVFS} initialVaultUnlocked={true} initialVaultKey={secretKey} />;
    }

    if (activeSplit.id === 'blog') {
      return <BlogApp vfs={initialVFS} />;
    }

    if (activeSplit.id.startsWith('blog:')) {
      const fileName = activeSplit.id.replace('blog:', '');
      return <BlogApp vfs={initialVFS} initialArticle={fileName} />;
    }

    return <div className="text-terminal-green">Loading app...</div>;
  };

  const systemHeader = (
    <div className="mb-4 space-y-2.5 select-text flex flex-col items-center w-full">
      {/* Big ASCII Banner - Centered Container with strict left-aligned pre content */}
      <div className="flex justify-center w-full overflow-x-auto py-1">
        <pre className="text-terminal-green font-bold text-[9px] sm:text-[12px] md:text-[14px] lg:text-[16px] leading-tight whitespace-pre text-left inline-block text-shadow-glow">
{`========================================================================================================
  ████████╗██████╗   █████╗ ███╗   ██╗    ████████╗██╗███████╗███╗   ██╗    ██████╗   █████╗ ████████╗
  ╚══██╔══╝██╔══██╗ ██╔══██╗████╗  ██║    ╚══██╔══╝██║██╔════╝████╗  ██║    ██╔══██╗ ██╔══██╗╚══██╔══╝
     ██║   ██████╔╝ ███████║██╔██╗ ██║       ██║   ██║█████╗  ██╔██╗ ██║    ██║  ██║ ███████║   ██║   
     ██║   ██╔══██╗ ██╔══██║██║╚██╗██║       ██║   ██║██╔══╝  ██║╚██╗██║    ██║  ██║ ██╔══██║   ██║   
     ██║   ██║  ██║ ██║  ██║██║ ╚████║       ██║   ██║███████╗██║ ╚████║    ██████╔╝ ██║  ██║   ██║   
     ╚═╝   ╚═╝  ╚═╝ ╚═╝  ╚═╝╚═╝  ╚═══╝       ╚═╝   ╚═╝╚══════╝╚═╝  ╚═══╝    ╚═════╝  ╚═╝  ╚═╝   ╚═╝   
========================================================================================================`}
        </pre>
      </div>

      {/* Recruiter & System Info Box with Clickable Links */}
      <div className="border border-terminal-green/40 bg-black/70 p-3 text-xs space-y-2.5 w-full max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pb-2 border-b border-terminal-green/20">
          <div>
            <span className="text-terminal-amber font-bold">[ CANDIDATE ]</span>{' '}
            <span className="text-terminal-green font-bold text-sm">Tran Tien Dat</span>{' '}
            <span className="text-emerald-400 text-xs block sm:inline">(Data Science & AI / Computational Mathematics)</span>
          </div>
          <div>
            <span className="text-terminal-amber font-bold">[ EDUCATION ]</span>{' '}
            <span className="text-gray-200">University of Science, VNU-HCM (GPA: 3.51/4.0)</span>
          </div>
        </div>

        {/* Clickable Channels */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-xs pt-0.5">
          <span className="text-terminal-amber font-bold">[ CHANNELS ]:</span>
          
          <a
            href="https://github.com/Likelipop"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-emerald-300 hover:text-terminal-amber hover:underline transition-colors"
          >
            <Github className="w-3.5 h-3.5 text-terminal-green" />
            <span>github.com/Likelipop</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-70" />
          </a>

          <a
            href="https://www.linkedin.com/in/dat-tran-5aa0613ab"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-emerald-300 hover:text-terminal-amber hover:underline transition-colors"
          >
            <Linkedin className="w-3.5 h-3.5 text-terminal-green" />
            <span>linkedin.com/in/dat-tran-5aa0613ab</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-70" />
          </a>

          <a
            href="mailto:verylikelipop@gmail.com"
            className="flex items-center gap-1 text-emerald-300 hover:text-terminal-amber hover:underline transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-terminal-green" />
            <span>verylikelipop@gmail.com</span>
          </a>

          <a
            href="https://www.readques.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-terminal-amber hover:underline transition-colors font-bold"
          >
            <Sparkles className="w-3.5 h-3.5 text-terminal-green" />
            <span>www.readques.app</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>

        {/* Quick Launch Buttons for Recruiters & Guests */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2 border-t border-terminal-green/20 text-[11px]">
          <span className="text-emerald-400 font-bold">[ QUICK LAUNCH ]:</span>
          
          <button
            onClick={() => handleCommand('motive')}
            className="px-2.5 py-0.5 bg-terminal-green text-black font-bold hover:bg-terminal-amber transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            motive (CV & Projects)
          </button>

          <button
            onClick={() => handleCommand('blog')}
            className="px-2.5 py-0.5 bg-black text-terminal-amber border border-terminal-amber/60 hover:bg-terminal-amber hover:text-black font-bold transition-colors flex items-center gap-1"
          >
            <BookOpen className="w-3 h-3" />
            blog
          </button>

          <button
            onClick={() => handleCommand('play --name snake')}
            className="px-2 py-0.5 bg-black text-terminal-green border border-terminal-green/50 hover:border-terminal-amber hover:text-terminal-amber transition-colors flex items-center gap-1"
          >
            <Play className="w-2.5 h-2.5" />
            play snake
          </button>

          <button
            onClick={() => handleCommand('play bloom')}
            className="px-2.5 py-0.5 bg-black text-purple-400 border border-purple-500/50 hover:bg-purple-500 hover:text-black font-bold transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-2.5 h-2.5" />
            play bloom
          </button>

          <button
            onClick={() => handleCommand('about')}
            className="px-2 py-0.5 bg-black text-terminal-green border border-terminal-green/50 hover:border-terminal-amber hover:text-terminal-amber transition-colors"
          >
            about
          </button>

          <button
            onClick={() => handleCommand('contact')}
            className="px-2 py-0.5 bg-black text-emerald-300 border border-terminal-green/40 hover:border-terminal-amber hover:text-terminal-amber transition-colors"
          >
            contact
          </button>

          <button
            onClick={() => handleCommand('help')}
            className="px-2 py-0.5 bg-black text-emerald-400 border border-terminal-green/30 hover:border-terminal-green hover:text-terminal-green transition-colors"
          >
            help
          </button>
        </div>
      </div>
    </div>
  );

  const mainTerminalContent = (
    <div className="flex flex-col min-h-full pb-10" onClick={handleTerminalClick}>
      {systemHeader}
      {/* Interactive Companions Hub (Mr. Dino & Princess Bloom) - Centered Container */}
      <div className="flex justify-center w-full my-2 px-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full max-w-5xl mx-auto items-stretch justify-items-center">
          <MrDino />
          <PrincessWidget onPlay={() => handleCommand('play bloom')} />
        </div>
      </div>
      <Output items={history} />
      <CommandLine 
        currentPath={getCwdString()} 
        onCommand={handleCommand} 
        inputRef={inputRef} 
      />
      <div ref={scrollRef} />
    </div>
  );

  return (
    <div className="w-full h-full bg-[#000000] text-terminal-green font-mono overflow-hidden">
      <WindowSplitter
        mainContent={mainTerminalContent}
        sideContent={renderSideContent()}
        sideTitle={activeSplit?.title}
        onCloseSide={() => setActiveSplit(null)}
      />
    </div>
  );
}
