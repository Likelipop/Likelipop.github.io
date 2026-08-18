'use client';

import React, { useState, useEffect } from 'react';

const FRAMES: string[][] = [
  [
    "       (\\__/)        .----------------------------------------------------------------.",
    "      ( • . •)      /  *bows politely* Welcome to Đạt's house, esteemed guest!        \\",
    "     /        \\    |   I am Mr. Worm, your butler and guide in this cozy space.       |",
    "  __/  \\___/  \\___/ |  Here you can learn about Đạt's passion, life, story, & hobbies. |",
    "                    |  Please make yourself at home! Type 'motive' to view his story,  |",
    "                    |  'play snake' for a fun game, or 'help' to see all rooms.        |",
    "                    '----------------------------------------------------------------'"
  ],
  [
    "       (\\__/)        .----------------------------------------------------------------.",
    "      ( - . -)      /  *bows politely* Welcome to Đạt's house, esteemed guest!        \\",
    "     /        \\    |   I am Mr. Worm, your butler and guide in this cozy space.       |",
    "  ___/\\___/  \\___/\\ |  Here you can learn about Đạt's passion, life, story, & hobbies. |",
    "                    |  Please make yourself at home! Type 'motive' to view his story,  |",
    "                    |  'play snake' for a fun game, or 'help' to see all rooms.        |",
    "                    '----------------------------------------------------------------'"
  ],
  [
    "       (\\__/)        .----------------------------------------------------------------.",
    "      ( ^ . ^)      /  *bows politely* Welcome to Đạt's house, esteemed guest!        \\",
    "     /    ~   \\    |   I am Mr. Worm, your butler and guide in this cozy space.       |",
    "  __/  \\___/  \\___/ |  Here you can learn about Đạt's passion, life, story, & hobbies. |",
    "                    |  Please make yourself at home! Type 'motive' to view his story,  |",
    "                    |  'play snake' for a fun game, or 'help' to see all rooms.        |",
    "                    '----------------------------------------------------------------'"
  ]
];

export function MrWorm() {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % FRAMES.length);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentFrame = FRAMES[frameIndex];

  return (
    <div className="text-terminal-amber font-mono text-xs sm:text-sm my-3 select-none flex justify-center w-full overflow-x-auto">
      <div className="leading-tight font-mono whitespace-pre text-left inline-block">
        {currentFrame.map((line, idx) => (
          <div key={idx}>{line}</div>
        ))}
      </div>
    </div>
  );
}

export default MrWorm;
