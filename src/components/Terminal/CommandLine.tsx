import React, { useState, useRef, useEffect } from 'react';

interface CommandLineProps {
  currentPath: string;
  onCommand: (cmd: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}

export function CommandLine({ currentPath, onCommand, inputRef }: CommandLineProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const trimmed = input.trim();
      if (trimmed) {
        setHistory(prev => [trimmed, ...prev]);
        setHistoryIndex(-1);
      }
      onCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && historyIndex < history.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div className="flex items-center font-mono text-sm sm:text-base">
      <span className="text-terminal-amber font-bold mr-2 whitespace-nowrap">
        ~(:, &gt; mr.worm:{currentPath}$
      </span>
      <div className="relative flex-1 flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent outline-none text-terminal-green border-none focus:ring-0 p-0 m-0 caret-transparent"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
        />
        {/* Custom blinking cursor simulation */}
        <span 
          className="absolute text-terminal-green animate-blink pointer-events-none"
          style={{ 
            left: `${input.length}ch`,
            background: 'currentColor',
            width: '1ch',
            height: '1.2em'
          }}
        >
          &nbsp;
        </span>
      </div>
    </div>
  );
}
