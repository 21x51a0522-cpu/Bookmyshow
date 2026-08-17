import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  isCircle: boolean;
  opacity: number;
}

export const ConfettiCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    const colors = [
      "#E11D48", // rose
      "#F43F5E", // pink
      "#F59E0B", // amber
      "#10B981", // emerald
      "#3B82F6", // blue
      "#8B5CF6", // purple
      "#FACC15", // yellow
      "#06B6D4", // cyan
    ];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Generate 160 burst particles from bottom-center
    const particles: Particle[] = [];
    const particleCount = 180;
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight * 0.85;

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 1.8 * (i / particleCount)) - (Math.PI * 0.9);
      const speed = Math.random() * 22 + 10;
      particles.push({
        x: startX + (Math.random() * 60 - 30),
        y: startY + (Math.random() * 40 - 20),
        vx: Math.cos(angle) * speed + (Math.random() * 4 - 2),
        vy: -Math.abs(Math.sin(angle) * speed) - (Math.random() * 8 + 6),
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        isCircle: Math.random() > 0.5,
        opacity: 1,
      });
    }

    const startTime = Date.now();
    const duration = 3200; // total 3.2s

    const render = () => {
      const elapsed = Date.now() - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (elapsed > duration) {
        return; // Finished
      }

      const fadeStart = 2200;
      const globalAlpha = elapsed > fadeStart ? 1 - (elapsed - fadeStart) / 1000 : 1;

      particles.forEach((p) => {
        // Physics update
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.42; // gravity
        p.vx *= 0.985; // drag
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, globalAlpha * p.opacity);
        ctx.fillStyle = p.color;

        if (p.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        }
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 w-full h-full"
    />
  );
};
