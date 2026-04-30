import { useEffect, useRef, useState, useCallback } from 'react';
import { Point, Direction } from '../types';
import { GRID_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';
import { Trophy, RefreshCw, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // Resize logic
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        const size = Math.min(width, height);
        setDimensions({ width: size, height: size });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const generateFood = useCallback((currentSnake: Point[]) => {
    const cols = dimensions.width / GRID_SIZE;
    const rows = dimensions.height / GRID_SIZE;
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * (cols - 2)) + 1,
        y: Math.floor(Math.random() * (rows - 2)) + 1,
      };
      const hitSnake = currentSnake.some(p => p.x === newFood.x && p.y === newFood.y);
      if (!hitSnake) break;
    }
    return newFood;
  }, [dimensions]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    setScore(0);
    onScoreChange(0);
    setFood({ x: 15, y: 15 });
    setIsGameOver(false);
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Wall collision
      const cols = Math.floor(dimensions.width / GRID_SIZE);
      const rows = Math.floor(dimensions.height / GRID_SIZE);
      if (newHead.x < 0 || newHead.x >= cols || newHead.y < 0 || newHead.y >= rows) {
        setIsGameOver(true);
        return prevSnake;
      }

      // Self collision
      if (prevSnake.some(p => p.x === newHead.x && p.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        const nextScore = score + 10;
        setScore(nextScore);
        onScoreChange(nextScore);
        if (nextScore > highScore) setHighScore(nextScore);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, generateFood, isGameOver, isPaused, score, dimensions, onScoreChange, highScore]);

  // Game Loop
  useEffect(() => {
    const speed = Math.max(MIN_SPEED, INITIAL_SPEED - (score * SPEED_INCREMENT));
    if (!isGameOver && !isPaused) {
      gameLoopRef.current = setInterval(moveSnake, speed);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, isGameOver, isPaused, score]);

  // Controls
    useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      switch (key) {
        case 'arrowup':
        case 'w':
          if (direction !== 'DOWN') setDirection('UP'); break;
        case 'arrowdown':
        case 's':
          if (direction !== 'UP') setDirection('DOWN'); break;
        case 'arrowleft':
        case 'a':
          if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'arrowright':
        case 'd':
          if (direction !== 'LEFT') setDirection('RIGHT'); break;
        case ' ': // Space for pause/resume
          if (!isGameOver) setIsPaused(prev => !prev);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver]);

  // Render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Grid (Subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= dimensions.width; i += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, dimensions.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(dimensions.width, i); ctx.stroke();
    }

    // Food (Neon Glow)
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff'; // Magenta/Pink
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(food.x * GRID_SIZE + 2, food.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);

    // Snake (Green Glow)
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ff9f'; // Neon Green
    ctx.fillStyle = '#00ff9f';
    snake.forEach((p, i) => {
      const alpha = 1 - (i / snake.length) * 0.5;
      ctx.globalAlpha = alpha;
      ctx.fillRect(p.x * GRID_SIZE + 1, p.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
    });
    ctx.globalAlpha = 1;

    // Reset shadow for next render
    ctx.shadowBlur = 0;
  }, [snake, food, dimensions]);

  return (
    <div ref={containerRef} id="snake-container" className="relative w-full h-full flex flex-col items-center justify-center bg-transparent rounded-none border-0 overflow-hidden">
      <div className="absolute top-4 left-4 right-4 flex gap-4 z-10 pointer-events-none">
        <div className="bg-black/80 border border-[#333] px-3 py-1 rounded">
          <span className="text-[10px] text-[#666] uppercase mr-2 tracking-tighter">Score</span>
          <span className="text-[#00ff9f] font-mono text-lg font-bold">{score.toString().padStart(5, '0')}</span>
        </div>
        <div className="bg-black/80 border border-[#333] px-3 py-1 rounded">
          <span className="text-[10px] text-[#666] uppercase mr-2 tracking-tighter">High</span>
          <span className="text-[#ff00ff] font-mono text-lg font-bold">{highScore.toString().padStart(5, '0')}</span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="bg-[#050505] border-2 border-[#1a1a1a] shadow-[0_0_50px_rgba(0,255,159,0.05)]"
        id="snake-canvas"
      />

      <AnimatePresence>
        {(isGameOver || isPaused) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm"
          >
            {isGameOver ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center"
              >
                <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter italic">Connection Lost</h2>
                <p className="text-[#00ff9f]/60 mb-8 font-mono text-xs tracking-[0.3em]">FINAL_DATA_SYNC: {score}</p>
                <button
                  onClick={resetGame}
                  id="reset-btn"
                  className="group flex items-center gap-3 px-8 py-3 border border-[#00ff9f] text-[#00ff9f] hover:bg-[#00ff9f] hover:text-black font-bold rounded-sm transition-all active:scale-95 shadow-[0_0_15px_rgba(0,255,159,0.2)]"
                >
                  <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                  REBOOT_ARCADE
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center"
              >
                <h2 className="text-3xl font-black text-white mb-8 uppercase tracking-[0.3em] italic">Synth<span className="text-[#00ff9f]">Snake</span></h2>
                <button
                  onClick={() => setIsPaused(false)}
                  id="start-btn"
                  className="group flex items-center gap-3 px-10 py-4 bg-[#00ff9f] hover:bg-[#00ff9f]/80 text-black font-black rounded-sm transition-all active:scale-95 shadow-[0_0_20px_rgba(0,255,159,0.4)] uppercase tracking-widest"
                >
                  <Play size={20} fill="currentColor" />
                  Initialize
                </button>
                <div className="mt-8 flex gap-8 text-[10px] uppercase tracking-[0.3em] text-[#444] font-mono justify-center">
                  <span>[ARROWS] Move</span>
                  <span>[SPACE] Pause</span>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
