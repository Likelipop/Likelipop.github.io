import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface WindowSplitterProps {
  mainContent: ReactNode;
  sideContent: ReactNode | null;
  sideTitle?: string;
  onCloseSide: () => void;
}

export function WindowSplitter({ mainContent, sideContent, sideTitle, onCloseSide }: WindowSplitterProps) {
  if (!sideContent) {
    return <div className="w-full h-full">{mainContent}</div>;
  }

  return (
    <div className="flex w-full h-full divide-x divide-terminal-dimGreen">
      {/* Main Terminal Area (Left Split) */}
      <div className="flex-1 min-w-[50%] h-full p-4 overflow-y-auto crt-content">
        {mainContent}
      </div>

      {/* Side App Area (Right Split) */}
      <div className="flex-1 min-w-[30%] max-w-[50%] h-full flex flex-col bg-[#050505]">
        {/* Split Header */}
        <div className="h-8 border-b border-terminal-dimGreen bg-[#0a0a0a] flex items-center justify-between px-3">
          <span className="text-xs text-terminal-green/80 font-bold uppercase tracking-wider">
            {sideTitle || 'App Window'}
          </span>
          <button 
            onClick={onCloseSide}
            className="text-terminal-green/60 hover:text-terminal-red transition-colors"
            title="Close Split"
          >
            <X size={16} />
          </button>
        </div>
        
        {/* Split Content */}
        <div className="flex-1 overflow-auto p-4 relative">
          {sideContent}
        </div>
      </div>
    </div>
  );
}
