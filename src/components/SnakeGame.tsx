import { useEffect, useState, useRef, useCallback } from 'react';
import { Play, RotateCcw, Trophy, Skull } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 120; // ms per tick

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';

function getRandomFoodPosition(snake: Point[]): Point {
  let newFood: Point;
  let isOccupied = true;
  while (isOccupied) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Ensure food doesn't spawn on the snake
    isOccupied = snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y);
  }
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return newFood!;
}

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 }); // Initial static food, overwritten almost immediately
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const directionRef = useRef(direction);
  const boardRef = useRef<HTMLDivElement>(null);

  // Initialize food properly on mount to avoid hydration mismatch if SSR (though we are SPA)
  useEffect(() => {
    setFood(getRandomFoodPosition(INITIAL_SNAKE));
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(getRandomFoodPosition(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    boardRef.current?.focus();
  };

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (directionRef.current) {
        case 'UP':
          newHead.y -= 1;
          break;
        case 'DOWN':
          newHead.y += 1;
          break;
        case 'LEFT':
          newHead.x -= 1;
          break;
        case 'RIGHT':
          newHead.x += 1;
          break;
      }

      // Check collision with walls
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setIsGameOver(true);
        return prevSnake;
      }

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check if food eaten
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        setFood(getRandomFoodPosition(newSnake));
        // Increase speed slightly
        setSpeed((s) => Math.max(50, s - 2)); 
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });
  }, [food, isGameOver, isPaused, highScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !isGameOver) {
        setIsPaused((p) => !p);
        return;
      }

      // Use a temp var to prevent opposite direction rapid double-press suicide
      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir !== 'LEFT') setDirection('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameOver]);

  // Update direction ref when state changes
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Game Loop
  useEffect(() => {
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [moveSnake, speed]);

  return (
    <div className="flex flex-col items-center">
      {/* Score Header */}
      <div className="flex items-center justify-between w-full max-w-[400px] mb-4 bg-black/50 backdrop-blur-md p-4 rounded-xl border border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
        <div className="flex flex-col">
          <span className="text-green-500/70 text-xs font-mono uppercase tracking-widest">Score</span>
          <span className="text-green-400 font-mono text-3xl font-bold shadow-green-400/50 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]">
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-fuchsia-500/70 text-xs font-mono uppercase tracking-widest flex items-center gap-1">
            <Trophy className="w-3 h-3" /> High Score
          </span>
          <span className="text-fuchsia-400 font-mono text-xl shadow-fuchsia-400/50 drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]">
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div 
        ref={boardRef}
        tabIndex={0}
        className="relative bg-[#0f0f13] border-2 border-green-500/50 rounded-lg p-1 shadow-[0_0_30px_rgba(34,197,94,0.2),inset_0_0_20px_rgba(34,197,94,0.1)] outline-none"
        style={{
          width: 'clamp(280px, 90vw, 400px)',
          aspectRatio: '1 / 1',
        }}
      >
        {/* Grid Background (Optional, adds nice aesthetic) */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(to right, #22c55e 1px, transparent 1px), linear-gradient(to bottom, #22c55e 1px, transparent 1px)`,
            backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
          }}
        />

        {/* Board Content */}
        <div className="w-full h-full relative">
          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className="absolute rounded-sm transition-all duration-75"
                style={{
                  left: `${(segment.x / GRID_SIZE) * 100}%`,
                  top: `${(segment.y / GRID_SIZE) * 100}%`,
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  backgroundColor: isHead ? '#4ade80' : '#22c55e',
                  boxShadow: isHead 
                    ? '0 0 10px #4ade80, 0 0 20px #22c55e' 
                    : '0 0 5px #22c55e',
                  zIndex: isHead ? 10 : 5,
                  transform: 'scale(0.9)' // slight gap between segments
                }}
              />
            );
          })}

          {/* Food */}
          <div
            className="absolute rounded-full bg-fuchsia-500 animate-pulse"
            style={{
              left: `${(food.x / GRID_SIZE) * 100}%`,
              top: `${(food.y / GRID_SIZE) * 100}%`,
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
              boxShadow: '0 0 10px #e879f9, 0 0 20px #d946ef',
              transform: 'scale(0.8)',
              zIndex: 8
            }}
          />
        </div>

        {/* Overlays */}
        {isGameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-20 rounded-md">
            <Skull className="w-16 h-16 text-red-500 mb-4 animate-pulse drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
            <h2 className="text-3xl font-black text-white font-mono tracking-widest mb-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">GAME OVER</h2>
            <p className="text-green-400 font-mono mb-6">Score: {score}</p>
            <button
              onClick={resetGame}
              className="flex items-center gap-2 px-6 py-3 bg-green-500/20 text-green-400 border border-green-500/50 rounded-lg hover:bg-green-500 hover:text-black hover:shadow-[0_0_20px_rgba(34,197,94,0.6)] transition-all duration-300 font-bold uppercase tracking-wider focus:outline-none"
            >
              <RotateCcw className="w-5 h-5" /> Try Again
            </button>
          </div>
        )}

        {isPaused && !isGameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20 rounded-md">
            <h2 className="text-xl font-bold text-cyan-400 font-mono tracking-widest mb-6 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">READY?</h2>
            <button
              onClick={() => setIsPaused(false)}
              className="flex items-center gap-2 px-8 py-4 bg-cyan-500 shadow-[0_0_20px_rgba(34,211,238,0.5)] text-black rounded-full hover:bg-cyan-400 hover:scale-105 hover:shadow-[0_0_30px_rgba(34,211,238,0.8)] active:scale-95 transition-all duration-300 font-black tracking-widest focus:outline-none"
            >
              <Play className="w-6 h-6 ml-1" fill="currentColor" /> START
            </button>
            <p className="mt-6 text-gray-400 text-sm font-mono flex items-center gap-4">
              <span className="flex items-center gap-1"><kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700 font-sans">W</kbd><kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700 font-sans">A</kbd><kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700 font-sans">S</kbd><kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700 font-sans">D</kbd> to move</span>
              <span className="flex items-center gap-1"><kbd className="bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700 font-sans">SPACE</kbd> to pause</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
