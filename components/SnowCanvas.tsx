'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface SnowCanvasProps {
  active: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
  tint: 'ice' | 'warm';
}

export default function SnowCanvas({ active }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const setupSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();

    const count = prefersReduced ? 30 : Math.min(115, Math.max(55, Math.floor(width / 14)));
    const flakes: Snowflake[] = [];

    const createFlake = (startAboveOnly: boolean): Snowflake => ({
      x: Math.random() * width,
      y: startAboveOnly ? -Math.random() * height * 1.1 - 10 : Math.random() * height,
      radius: 1 + Math.random() * 2.5,
      speedY: (prefersReduced ? 0.25 : 0.55) + Math.random() * (prefersReduced ? 0.45 : 1.15),
      driftAmplitude: 0.35 + Math.random() * 0.9,
      driftSpeed: 0.004 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.22 + Math.random() * 0.62,
      tint: Math.random() > 0.86 ? 'warm' : 'ice',
    });

    for (let i = 0; i < count; i++) {
      // Spawn above the viewport so when snow starts after the intro shake,
      // snowflakes visibly drift down from the top of the screen
      flakes.push(createFlake(true));
    }

    let tick = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (activeRef.current) {
        tick += 1;
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speedY;
          f.x += Math.sin(tick * f.driftSpeed + f.phase) * f.driftAmplitude;

          if (f.y > height + 12) {
            f.y = -10 - Math.random() * 40;
            f.x = Math.random() * width;
          }
          if (f.x < -12) f.x = width + 12;
          if (f.x > width + 12) f.x = -12;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          if (f.tint === 'warm') {
            ctx.fillStyle = `rgba(255, 195, 202, ${f.opacity * 0.72})`;
          } else {
            ctx.fillStyle = `rgba(225, 240, 255, ${f.opacity})`;
          }
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('resize', setupSize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setupSize);
    };
  }, []);

  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}
