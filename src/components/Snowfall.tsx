import { useEffect, useRef } from 'react';

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  phase: number;
  alpha: number;
};

function makeFlakes(width: number, height: number): Flake[] {
  const count = Math.min(64, Math.max(24, Math.round(width / 22)));
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.8 + Math.random() * 1.9,
    speed: 16 + Math.random() * 34,
    drift: -9 + Math.random() * 18,
    sway: 0.35 + Math.random() * 0.95,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.26 + Math.random() * 0.38,
  }));
}

export function Snowfall({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = makeFlakes(width, height);
    let frame = 0;
    let last = performance.now();
    let stopped = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = makeFlakes(width, height);
    };

    const tick = (now: number) => {
      if (stopped) {
        return;
      }
      const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!document.hidden) {
        context.clearRect(0, 0, width, height);
        const t = now / 1000;
        for (const flake of flakes) {
          flake.y += flake.speed * delta;
          flake.x += (flake.drift + Math.sin(t * flake.sway + flake.phase) * 10) * delta;
          if (flake.y > height + 12) {
            flake.y = -12;
            flake.x = Math.random() * width;
          }
          if (flake.x < -16) {
            flake.x = width + 14;
          } else if (flake.x > width + 16) {
            flake.x = -14;
          }
          context.beginPath();
          context.fillStyle = `rgba(255, 252, 244, ${flake.alpha * 0.28})`;
          context.arc(flake.x, flake.y, flake.radius * 2.1, 0, Math.PI * 2);
          context.fill();
          context.beginPath();
          context.fillStyle = `rgba(255, 253, 248, ${flake.alpha})`;
          context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          context.fill();
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = window.requestAnimationFrame(tick);

    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) {
    return null;
  }
  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />;
}
