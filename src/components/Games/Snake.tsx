'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 1, y: 0 });
    setFood(generateFood([{ x: 10, y: 10 }]));
    setGameOver(false);
    setScore(0);
    setIsPlaying(true);
    containerRef.current?.focus();
  };

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        // Check wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, Math.max(50, INITIAL_SPEED - score));
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPlaying, score, generateFood]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (!isPlaying || gameOver) {
        e.preventDefault();
        resetGame();
        return;
      }
    }

    if (!isPlaying || gameOver) return;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        e.preventDefault();
        if (direction.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        e.preventDefault();
        if (direction.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        e.preventDefault();
        if (direction.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        e.preventDefault();
        if (direction.x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  };

  useEffect(() => {
    if (containerRef.current) {
        containerRef.current.focus();
    }
  }, []);

  return (
    <div 
      ref={containerRef}
      className="flex flex-col items-center justify-center h-full text-terminal-green outline-none font-mono"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="text-center mb-2">
        <pre className="text-[10px] sm:text-xs text-terminal-amber font-bold leading-none">
{`   _________________________________
  /                                 \\
 |   S N A K E   A R C A D E   O S   |
  \\_________________________________/`}
        </pre>
      </div>

      <div className="relative border-4 border-double border-terminal-green p-1 bg-[#020202] shadow-[0_0_15px_#00FF41]">
        <div className="absolute -top-4 left-4 bg-black px-2 text-xs text-terminal-dimGreen">SCORE: {score.toString().padStart(4, '0')}</div>
        <div 
          className="relative bg-black overflow-hidden"
          style={{
            width: `${GRID_SIZE * 15}px`,
            height: `${GRID_SIZE * 15}px`,
          }}
        >
          {snake.map((segment, index) => (
            <div
              key={index}
              className="absolute bg-terminal-green border border-black"
              style={{
                left: `${segment.x * 15}px`,
                top: `${segment.y * 15}px`,
                width: '15px',
                height: '15px',
              }}
            />
          ))}
          <div
            className="absolute bg-terminal-red rounded-full"
            style={{
              left: `${food.x * 15}px`,
              top: `${food.y * 15}px`,
              width: '15px',
              height: '15px',
              boxShadow: '0 0 5px red'
            }}
          />
          
          {!isPlaying && !gameOver && (
            <div 
              onClick={resetGame}
              className="absolute inset-0 bg-black/80 flex items-center justify-center border border-terminal-green/30 cursor-pointer hover:bg-black/70 transition-colors"
            >
              <p className="text-sm animate-pulse text-terminal-green">[ INSERT COIN - PRESS ENTER OR CLICK ]</p>
            </div>
          )}

          {gameOver && (
            <div 
              onClick={resetGame}
              className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-center border border-terminal-red/30 cursor-pointer hover:bg-black/80 transition-colors"
            >
              <pre className="text-terminal-red font-bold text-[10px] leading-none mb-4 text-shadow-glow pointer-events-none">
{`  __ _  __ _ _ __ ___   ___ 
 / _\` |/ _\` | '_ \` _ \\ / _ \\
| (_| | (_| | | | | | |  __/
 \\__, |\\__,_|_| |_| |_|\\___|
 |___/                      
  ___  __   __ ___  _ __ 
 / _ \\ \\ \\ / // _ \\| '__|
| (_) | \\ V /|  __/| |   
 \\___/   \\_/  \\___||_|   `}
              </pre>
              <p className="text-xs text-terminal-amber animate-pulse mt-2">[ PRESS ENTER OR CLICK TO RESTART ]</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 text-center text-xs text-terminal-dimGreen">
        <pre className="leading-tight">
{`      [W]
   [A][S][D]
 OR ARROW KEYS `}
        </pre>
      </div>
    </div>
  );
}
