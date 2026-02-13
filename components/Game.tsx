
import React, { useRef, useEffect, useCallback } from 'react';
import { Entity, GameState, Vector } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRAVITY, JUMP_FORCE, MOVE_SPEED, FRICTION, COLORS } from '../constants';

interface GameProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
}

const Game: React.FC<GameProps> = ({ gameState, setGameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  const stateRef = useRef<GameState>(gameState);
  const keys = useRef<{ [key: string]: boolean }>({});
  
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  const player = useRef<Entity>({
    id: 'player',
    type: 'PLAYER',
    pos: { x: 50, y: 400 },
    vel: { x: 0, y: 0 },
    width: 30,
    height: 45,
    color: COLORS.PLAYER,
    isGrounded: false
  });

  const platforms = useRef<Entity[]>([]);
  const enemies = useRef<Entity[]>([]);
  const coins = useRef<Entity[]>([]);
  const scrollOffset = useRef(0);
  const frameCount = useRef(0);

  const initLevel = useCallback((level: number) => {
    scrollOffset.current = 0;
    player.current.pos = { x: 50, y: 400 };
    player.current.vel = { x: 0, y: 0 };
    
    // Niveles re-diseñados para ser "humanamente posibles"
    // Gaps máximos recomendados: ~250px-300px horizontalmente
    if (level === 1) {
      platforms.current = [
        { id: 'g1', type: 'PLATFORM', pos: { x: 0, y: 550 }, vel: { x: 0, y: 0 }, width: 1500, height: 50, color: COLORS.PLATFORM },
        { id: 'g2', type: 'PLATFORM', pos: { x: 1750, y: 550 }, vel: { x: 0, y: 0 }, width: 1200, height: 50, color: COLORS.PLATFORM },
        { id: 'g3', type: 'PLATFORM', pos: { x: 3100, y: 550 }, vel: { x: 0, y: 0 }, width: 1900, height: 50, color: COLORS.PLATFORM },
        { id: 'p1', type: 'PLATFORM', pos: { x: 400, y: 420 }, vel: { x: 0, y: 0 }, width: 160, height: 20, color: COLORS.PLATFORM },
        { id: 'p2', type: 'PLATFORM', pos: { x: 750, y: 320 }, vel: { x: 0, y: 0 }, width: 160, height: 20, color: COLORS.PLATFORM },
        { id: 'p3', type: 'PLATFORM', pos: { x: 1100, y: 440 }, vel: { x: 0, y: 0 }, width: 200, height: 20, color: COLORS.PLATFORM },
        { id: 'p4', type: 'PLATFORM', pos: { x: 2000, y: 380 }, vel: { x: 0, y: 0 }, width: 200, height: 20, color: COLORS.PLATFORM },
        { id: 'p5', type: 'PLATFORM', pos: { x: 2400, y: 300 }, vel: { x: 0, y: 0 }, width: 200, height: 20, color: COLORS.PLATFORM },
        { id: 'p6', type: 'PLATFORM', pos: { x: 3800, y: 420 }, vel: { x: 0, y: 0 }, width: 300, height: 20, color: COLORS.PLATFORM },
      ];
      enemies.current = [
        { id: 'e1', type: 'ENEMY', variant: 'BASIC', pos: { x: 600, y: 520 }, vel: { x: -2, y: 0 }, width: 30, height: 30, color: COLORS.ENEMY_BASIC },
        { id: 'e2', type: 'ENEMY', variant: 'BASIC', pos: { x: 1100, y: 520 }, vel: { x: -1.5, y: 0 }, width: 30, height: 30, color: COLORS.ENEMY_BASIC },
        { id: 'e3', type: 'ENEMY', variant: 'BASIC', pos: { x: 2200, y: 520 }, vel: { x: -2.5, y: 0 }, width: 30, height: 30, color: COLORS.ENEMY_BASIC },
        { id: 'e4', type: 'ENEMY', variant: 'FLYING', pos: { x: 2800, y: 250 }, vel: { x: -2, y: 0 }, width: 30, height: 30, color: COLORS.ENEMY_FLYING },
        { id: 'e5', type: 'ENEMY', variant: 'BASIC', pos: { x: 4200, y: 520 }, vel: { x: -2, y: 0 }, width: 30, height: 30, color: COLORS.ENEMY_BASIC },
      ];
      coins.current = Array.from({length: 10}, (_, i) => ({
        id: `c${i}`, type: 'COIN', pos: { x: 400 + i * 450, y: 350 - (i % 3) * 50 }, vel: { x: 0, y: 0 }, width: 20, height: 20, color: COLORS.COIN
      }));
    } else if (level === 2) {
      platforms.current = [
        { id: 'g1', type: 'PLATFORM', pos: { x: 0, y: 550 }, vel: { x: 0, y: 0 }, width: 600, height: 50, color: COLORS.PLATFORM },
        { id: 'g2', type: 'PLATFORM', pos: { x: 800, y: 480 }, vel: { x: 0, y: 0 }, width: 600, height: 50, color: COLORS.PLATFORM },
        { id: 'g3', type: 'PLATFORM', pos: { x: 1600, y: 480 }, vel: { x: 0, y: 0 }, width: 800, height: 50, color: COLORS.PLATFORM },
        { id: 'g4', type: 'PLATFORM', pos: { x: 2600, y: 440 }, vel: { x: 0, y: 0 }, width: 600, height: 50, color: COLORS.PLATFORM },
        { id: 'g5', type: 'PLATFORM', pos: { x: 3400, y: 550 }, vel: { x: 0, y: 0 }, width: 1600, height: 50, color: COLORS.PLATFORM },
        // Plataformas intermedias para saltos verticales
        { id: 'p1', type: 'PLATFORM', pos: { x: 1200, y: 300 }, vel: { x: 0, y: 0 }, width: 150, height: 20, color: COLORS.PLATFORM },
        { id: 'p1b', type: 'PLATFORM', pos: { x: 1400, y: 150 }, vel: { x: 0, y: 0 }, width: 150, height: 20, color: COLORS.PLATFORM },
        { id: 'p2', type: 'PLATFORM', pos: { x: 2200, y: 300 }, vel: { x: 0, y: 0 }, width: 150, height: 20, color: COLORS.PLATFORM },
        { id: 'p3', type: 'PLATFORM', pos: { x: 3000, y: 300 }, vel: { x: 0, y: 0 }, width: 150, height: 20, color: COLORS.PLATFORM },
      ];
      enemies.current = [
        { id: 'e1', type: 'ENEMY', variant: 'FLYING', pos: { x: 500, y: 200 }, vel: { x: -3.5, y: 0 }, width: 30, height: 30, color: '#a855f7' },
        { id: 'e2', type: 'ENEMY', variant: 'FLYING', pos: { x: 1500, y: 100 }, vel: { x: -4, y: 0 }, width: 30, height: 30, color: '#a855f7' },
        { id: 'e3', type: 'ENEMY', variant: 'BASIC', pos: { x: 1900, y: 450 }, vel: { x: -3, y: 0 }, width: 30, height: 30, color: '#7e22ce' },
        { id: 'e4', type: 'ENEMY', variant: 'FLYING', pos: { x: 2900, y: 200 }, vel: { x: -3.5, y: 0 }, width: 30, height: 30, color: '#a855f7' },
        { id: 'e5', type: 'ENEMY', variant: 'BASIC', pos: { x: 4400, y: 520 }, vel: { x: -3, y: 0 }, width: 30, height: 30, color: '#7e22ce' },
      ];
      coins.current = Array.from({length: 15}, (_, i) => ({
        id: `c${i}`, type: 'COIN', pos: { x: 300 + i*320, y: 250 + Math.sin(i)*80 }, vel: { x: 0, y: 0 }, width: 20, height: 20, color: COLORS.COIN
      }));
    } else { // Level 3
      platforms.current = [
        { id: 'g1', type: 'PLATFORM', pos: { x: 0, y: 550 }, vel: { x: 0, y: 0 }, width: 400, height: 50, color: COLORS.PLATFORM },
        { id: 'p1', type: 'PLATFORM', pos: { x: 550, y: 450 }, vel: { x: 0, y: 0 }, width: 250, height: 20, color: COLORS.PLATFORM },
        { id: 'p2', type: 'PLATFORM', pos: { x: 900, y: 350 }, vel: { x: 0, y: 0 }, width: 250, height: 20, color: COLORS.PLATFORM },
        { id: 'p3', type: 'PLATFORM', pos: { x: 1250, y: 450 }, vel: { x: 0, y: 0 }, width: 250, height: 20, color: COLORS.PLATFORM },
        { id: 'p4', type: 'PLATFORM', pos: { x: 1650, y: 300 }, vel: { x: 0, y: 0 }, width: 250, height: 20, color: COLORS.PLATFORM },
        { id: 'p5', type: 'PLATFORM', pos: { x: 2100, y: 420 }, vel: { x: 0, y: 0 }, width: 400, height: 20, color: COLORS.PLATFORM },
        { id: 'p6', type: 'PLATFORM', pos: { x: 2800, y: 450 }, vel: { x: 0, y: 0 }, width: 400, height: 20, color: COLORS.PLATFORM },
        { id: 'p7', type: 'PLATFORM', pos: { x: 3500, y: 350 }, vel: { x: 0, y: 0 }, width: 400, height: 20, color: COLORS.PLATFORM },
        { id: 'p8', type: 'PLATFORM', pos: { x: 4200, y: 500 }, vel: { x: 0, y: 0 }, width: 800, height: 50, color: COLORS.PLATFORM },
      ];
      enemies.current = [
        { id: 'e1', type: 'ENEMY', variant: 'SPIKY', pos: { x: 600, y: 420 }, vel: { x: -2, y: 0 }, width: 30, height: 30, color: '#450a0a' },
        { id: 'e2', type: 'ENEMY', variant: 'SPIKY', pos: { x: 1300, y: 420 }, vel: { x: -2.5, y: 0 }, width: 30, height: 30, color: '#450a0a' },
        { id: 'e3', type: 'ENEMY', variant: 'FLYING', pos: { x: 1800, y: 150 }, vel: { x: -4.5, y: 0 }, width: 30, height: 30, color: '#7f1d1d' },
        { id: 'e4', type: 'ENEMY', variant: 'SPIKY', pos: { x: 2300, y: 390 }, vel: { x: -3, y: 0 }, width: 30, height: 30, color: '#450a0a' },
        { id: 'e5', type: 'ENEMY', variant: 'FLYING', pos: { x: 3200, y: 200 }, vel: { x: -5, y: 0 }, width: 30, height: 30, color: '#7f1d1d' },
        { id: 'e6', type: 'ENEMY', variant: 'SPIKY', pos: { x: 4500, y: 470 }, vel: { x: -4, y: 0 }, width: 30, height: 30, color: '#450a0a' },
      ];
      coins.current = Array.from({length: 8}, (_, i) => ({
        id: `c${i}`, type: 'COIN', pos: { x: 600 + i*600, y: 200 }, vel: { x: 0, y: 0 }, width: 25, height: 25, color: COLORS.COIN
      }));
    }
  }, []);

  useEffect(() => {
    if (gameState.status === 'PLAYING') {
      initLevel(gameState.level);
    }
  }, [gameState.status, gameState.level, initLevel]);

  const handlePlayerDeath = useCallback(() => {
    setGameState(prev => {
      const newLives = prev.lives - 1;
      if (newLives <= 0) return { ...prev, lives: 0, status: 'GAMEOVER' };
      player.current.pos = { x: 50, y: 400 };
      player.current.vel = { x: 0, y: 0 };
      scrollOffset.current = 0;
      return { ...prev, lives: newLives };
    });
  }, [setGameState]);

  const update = useCallback(() => {
    const currentStatus = stateRef.current.status;
    if (currentStatus !== 'PLAYING') return;

    const p = player.current;
    frameCount.current++;

    if (keys.current['KeyA'] || keys.current['a']) p.vel.x -= 0.6;
    if (keys.current['KeyD'] || keys.current['d']) p.vel.x += 0.6;
    
    const jumpPressed = keys.current['Space'] || keys.current[' '];
    if (jumpPressed && p.isGrounded) {
      p.vel.y = JUMP_FORCE;
      p.isGrounded = false;
    }

    if (!jumpPressed && p.vel.y < -4) {
      p.vel.y = -4; 
    }

    p.vel.x *= FRICTION;
    p.vel.y += GRAVITY;
    p.pos.x += p.vel.x;
    p.pos.y += p.vel.y;

    if (p.pos.y > CANVAS_HEIGHT) {
      handlePlayerDeath();
    }

    const targetScroll = Math.max(0, p.pos.x - 300);
    scrollOffset.current += (targetScroll - scrollOffset.current) * 0.1;

    p.isGrounded = false;
    platforms.current.forEach(plat => {
      if (
        p.pos.x < plat.pos.x + plat.width &&
        p.pos.x + p.width > plat.pos.x &&
        p.pos.y < plat.pos.y + plat.height &&
        p.pos.y + p.height > plat.pos.y
      ) {
        if (p.vel.y > 0 && p.pos.y + p.height - p.vel.y <= plat.pos.y) {
          p.pos.y = plat.pos.y - p.height;
          p.vel.y = 0;
          p.isGrounded = true;
        } else if (p.vel.y < 0 && p.pos.y - p.vel.y >= plat.pos.y + plat.height) {
          p.pos.y = plat.pos.y + plat.height;
          p.vel.y = 0;
        } else if (p.vel.x > 0 && p.pos.x + p.width - p.vel.x <= plat.pos.x) {
          p.pos.x = plat.pos.x - p.width;
          p.vel.x = 0;
        } else if (p.vel.x < 0 && p.pos.x - p.vel.x >= plat.pos.x + plat.width) {
          p.pos.x = plat.pos.x + plat.width;
          p.vel.x = 0;
        }
      }
    });

    enemies.current.forEach(enemy => {
      if (enemy.isDead) return;
      enemy.pos.x += enemy.vel.x;
      if (enemy.variant === 'FLYING') {
        enemy.pos.y += Math.sin(frameCount.current * 0.05) * 2;
      }
      
      // Patrulla con límites de plataforma (básico)
      if (Math.abs(enemy.pos.x % 600) < 5) enemy.vel.x *= -1;

      if (
        p.pos.x < enemy.pos.x + enemy.width &&
        p.pos.x + p.width > enemy.pos.x &&
        p.pos.y < enemy.pos.y + enemy.height &&
        p.pos.y + p.height > enemy.pos.y
      ) {
        if (p.vel.y > 0 && p.pos.y + p.height < enemy.pos.y + enemy.height / 2 && enemy.variant !== 'SPIKY') {
          enemy.isDead = true;
          p.vel.y = JUMP_FORCE / 1.5;
          setGameState(prev => ({ ...prev, score: prev.score + 250 }));
        } else {
          handlePlayerDeath();
        }
      }
    });

    coins.current = coins.current.filter(coin => {
      const isCollected = (
        p.pos.x < coin.pos.x + coin.width &&
        p.pos.x + p.width > coin.pos.x &&
        p.pos.y < coin.pos.y + coin.height &&
        p.pos.y + p.height > coin.pos.y
      );
      if (isCollected) {
        setGameState(prev => ({ ...prev, score: prev.score + 100 }));
      }
      return !isCollected;
    });

    if (p.pos.x > 4900) {
      setGameState(prev => ({ ...prev, status: 'VICTORY' }));
    }
  }, [setGameState, handlePlayerDeath]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Parallax
    for (let i = 0; i < 25; i++) {
      const x = (i * 250 - (scrollOffset.current * 0.3)) % 5000;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 200, 150, 400);
      ctx.fillStyle = (frameCount.current + i) % 60 > 30 ? '#334155' : '#475569';
      for(let w = 0; w < 4; w++) {
        ctx.fillRect(x + 20 + w*30, 240, 10, 10);
      }
    }

    ctx.save();
    ctx.translate(-scrollOffset.current, 0);

    // Meta: Corazón Dorado Gigante
    ctx.fillStyle = '#fbbf24';
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'white';
    drawHeart(ctx, 4950, 450, 50, true);
    ctx.shadowBlur = 0;

    platforms.current.forEach(plat => {
      ctx.fillStyle = plat.color;
      ctx.fillRect(plat.pos.x, plat.pos.y, plat.width, plat.height);
      ctx.shadowBlur = 10;
      ctx.shadowColor = COLORS.NEON_BLUE;
      ctx.strokeStyle = COLORS.NEON_BLUE;
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.pos.x, plat.pos.y, plat.width, 2);
      ctx.shadowBlur = 0;
    });

    coins.current.forEach(coin => {
      const bobbing = Math.sin(frameCount.current * 0.1) * 5;
      ctx.fillStyle = coin.color;
      ctx.shadowBlur = 15;
      ctx.shadowColor = 'gold';
      drawHeart(ctx, coin.pos.x + coin.width/2, coin.pos.y + coin.height/2 + bobbing, coin.width/2, true);
      ctx.shadowBlur = 0;
    });

    enemies.current.forEach(enemy => {
      if (enemy.isDead) return;
      
      const level = stateRef.current.level;
      let bodyColor = enemy.color;
      let glowColor = 'red';
      
      if (level === 2) {
        bodyColor = '#a855f7'; 
        glowColor = '#00ffff'; 
      } else if (level === 3) {
        bodyColor = '#450a0a'; 
        glowColor = '#dc2626'; 
      }

      ctx.fillStyle = bodyColor;
      const pulse = 1 + Math.sin(frameCount.current * 0.2) * 0.1;
      
      if (level === 2) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = glowColor;
      }
      
      drawHeart(ctx, enemy.pos.x + enemy.width/2, enemy.pos.y + enemy.height/2, (enemy.width/2) * pulse, false);
      ctx.shadowBlur = 0;

      ctx.fillStyle = level === 2 ? '#00ffff' : 'white';
      ctx.fillRect(enemy.pos.x + 6, enemy.pos.y + 10, 4, 4);
      ctx.fillRect(enemy.pos.x + 20, enemy.pos.y + 10, 4, 4);
      
      if (enemy.variant === 'SPIKY') {
        ctx.fillStyle = level === 3 ? '#b91c1c' : 'white';
        for(let s=0; s<3; s++) {
          ctx.beginPath();
          ctx.moveTo(enemy.pos.x + s*10, enemy.pos.y);
          ctx.lineTo(enemy.pos.x + 5 + s*10, enemy.pos.y - 10);
          ctx.lineTo(enemy.pos.x + 10 + s*10, enemy.pos.y);
          ctx.fill();
        }
      }
    });

    const p = player.current;
    const breathe = Math.sin(frameCount.current * 0.15) * 2;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.pos.x, p.pos.y + breathe, p.width, p.height - breathe);
    ctx.fillStyle = '#fecaca';
    ctx.fillRect(p.pos.x + 5, p.pos.y + 8 + breathe, p.width - 10, 15);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(p.pos.x - 2, p.pos.y + breathe, p.width + 4, 8);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(p.pos.x, p.pos.y + 35, p.width, 10);
    
    ctx.shadowBlur = 15;
    ctx.shadowColor = COLORS.NEON_BLUE;
    ctx.restore();
  }, []);

  const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isAngelic: boolean) => {
    ctx.beginPath();
    ctx.moveTo(x, y + size / 4);
    ctx.bezierCurveTo(x, y, x - size, y, x - size, y + size / 2);
    ctx.bezierCurveTo(x - size, y + size, x, y + size * 1.5, x, y + size * 1.5);
    ctx.bezierCurveTo(x, y + size * 1.5, x + size, y + size, x + size, y + size / 2);
    ctx.bezierCurveTo(x + size, y, x, y, x, y + size / 4);
    ctx.fill();
    
    if (isAngelic) {
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - size/1.5, size, size/4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const gameLoop = useCallback(() => {
    update();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) draw(ctx);
    requestRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keys.current[e.code] = true;
    const handleKeyUp = (e: KeyboardEvent) => keys.current[e.code] = false;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameLoop]);

  return (
    <canvas 
      ref={canvasRef} 
      width={CANVAS_WIDTH} 
      height={CANVAS_HEIGHT}
      className="max-w-full h-auto block"
    />
  );
};

export default Game;
