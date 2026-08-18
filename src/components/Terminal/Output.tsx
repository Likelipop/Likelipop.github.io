import React from 'react';

export interface OutputItem {
  id: string;
  type: 'input' | 'output' | 'error';
  content: string;
  path?: string; // the path when the command was run
}

export function Output({ items }: { items: OutputItem[] }) {
  return (
    <div className="flex flex-col space-y-1 mb-2">
      {items.map((item) => (
        <div key={item.id} className="font-mono text-sm sm:text-base">
          {item.type === 'input' && (
            <div className="flex items-center text-terminal-green">
              <span className="text-terminal-amber font-bold mr-2">
                ~(:, &gt; mr.worm:{item.path}$
              </span>
              <span>{item.content}</span>
            </div>
          )}
          {item.type === 'output' && item.content && (
            <div 
              className="text-gray-300 whitespace-pre-wrap leading-relaxed mt-1 mb-3"
              dangerouslySetInnerHTML={{ __html: item.content }}
            />
          )}
          {item.type === 'error' && (
            <div className="text-terminal-red whitespace-pre-wrap mt-1 mb-3">
              {item.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
