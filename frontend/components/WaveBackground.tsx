"use client";

import { useEffect, useRef } from "react";

/**
 * Animated waveform canvas background for the hero section.
 * Renders multiple overlapping sine waves with phase animation.
 */
export default function WaveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener("resize", resize);

    const waves = [
      { amplitude: 60, frequency: 0.008, speed: 0.02, color: "rgba(6, 182, 212, 0.12)", yOffset: 0.45 },
      { amplitude: 45, frequency: 0.012, speed: 0.025, color: "rgba(139, 92, 246, 0.10)", yOffset: 0.50 },
      { amplitude: 35, frequency: 0.015, speed: 0.015, color: "rgba(16, 185, 129, 0.08)", yOffset: 0.55 },
      { amplitude: 50, frequency: 0.010, speed: 0.03, color: "rgba(6, 182, 212, 0.06)", yOffset: 0.40 },
      { amplitude: 25, frequency: 0.020, speed: 0.035, color: "rgba(244, 63, 94, 0.06)", yOffset: 0.60 },
    ];

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      waves.forEach((wave) => {
        ctx.beginPath();
        ctx.moveTo(0, canvas.height);

        for (let x = 0; x <= canvas.width; x += 2) {
          const y =
            canvas.height * wave.yOffset +
            Math.sin(x * wave.frequency + time * wave.speed) * wave.amplitude +
            Math.sin(x * wave.frequency * 1.5 + time * wave.speed * 0.7) * (wave.amplitude * 0.4);
          
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();
        ctx.fillStyle = wave.color;
        ctx.fill();
      });

      // Draw flowing particles
      for (let i = 0; i < 30; i++) {
        const x = ((i * 73 + time * 0.5) % canvas.width);
        const baseY = canvas.height * 0.5;
        const y = baseY + Math.sin(x * 0.01 + time * 0.02 + i) * 80;
        const size = 1 + Math.sin(time * 0.03 + i) * 1;
        const alpha = 0.2 + Math.sin(time * 0.02 + i * 0.5) * 0.15;

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0
          ? `rgba(6, 182, 212, ${alpha})`
          : `rgba(139, 92, 246, ${alpha})`;
        ctx.fill();
      }

      time += 1;
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.8 }}
    />
  );
}
