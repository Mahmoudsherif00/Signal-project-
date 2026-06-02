"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/**
 * Animated visualization preview showing demo waveform, FFT, and spectrogram-like charts.
 */
export default function VisualizationPreview() {
  const [activeViz, setActiveViz] = useState(0);
  const vizLabels = ["Waveform", "FFT Spectrum", "Spectrogram"];

  // Auto-cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveViz((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      {/* Tab selector */}
      <div className="flex gap-2 mb-6 justify-center">
        {vizLabels.map((label, i) => (
          <button
            key={label}
            onClick={() => setActiveViz(i)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              activeViz === i
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                : "bg-slate-800/50 text-slate-400 border border-transparent hover:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Visualization area */}
      <motion.div
        key={activeViz}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card p-6 h-64 relative overflow-hidden"
      >
        {activeViz === 0 && <WaveformDemo />}
        {activeViz === 1 && <FFTDemo />}
        {activeViz === 2 && <SpectrogramDemo />}
      </motion.div>
    </div>
  );
}

function WaveformDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    let t = 0;
    let animId: number;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Original waveform
      ctx.beginPath();
      ctx.strokeStyle = "rgba(6, 182, 212, 0.8)";
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x++) {
        const y =
          h / 2 +
          Math.sin((x / w) * 8 * Math.PI + t * 0.03) * (h * 0.3) *
            (0.7 + 0.3 * Math.sin((x / w) * 2 * Math.PI));
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Processed waveform
      ctx.beginPath();
      ctx.strokeStyle = "rgba(139, 92, 246, 0.6)";
      ctx.lineWidth = 1.5;
      for (let x = 0; x < w; x++) {
        const y =
          h / 2 +
          Math.sin((x / w) * 8 * Math.PI + t * 0.03) * (h * 0.2) *
            (0.5 + 0.5 * Math.sin((x / w) * 2 * Math.PI));
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      t++;
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

function FFTDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    let t = 0;
    let animId: number;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const bars = 64;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      const barWidth = w / bars - 2;

      for (let i = 0; i < bars; i++) {
        const frequency = i / bars;
        const amplitude =
          Math.exp(-frequency * 3) * 0.8 +
          Math.sin(frequency * 10 + t * 0.05) * 0.1 +
          (Math.abs(frequency - 0.15) < 0.05 ? 0.3 : 0) +
          (Math.abs(frequency - 0.35) < 0.03 ? 0.2 : 0);

        const barHeight = amplitude * h * 0.85;
        const x = i * (barWidth + 2);
        const y = h - barHeight;

        // Gradient per bar
        const gradient = ctx.createLinearGradient(x, y, x, h);
        gradient.addColorStop(0, `rgba(6, 182, 212, ${0.6 + amplitude * 0.4})`);
        gradient.addColorStop(1, `rgba(139, 92, 246, ${0.3 + amplitude * 0.3})`);

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      t++;
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

function SpectrogramDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let t = 0;
    let animId: number;
    const w = canvas.width;
    const h = canvas.height;

    const draw = () => {
      // Shift existing image left
      const imageData = ctx.getImageData(1, 0, w - 1, h);
      ctx.putImageData(imageData, 0, 0);

      // Draw new column
      for (let y = 0; y < h; y++) {
        const freq = 1 - y / h;
        const intensity =
          Math.exp(-Math.abs(freq - 0.3 - 0.1 * Math.sin(t * 0.02)) * 8) * 200 +
          Math.exp(-Math.abs(freq - 0.6 + 0.05 * Math.sin(t * 0.03)) * 12) * 150 +
          Math.random() * 20;

        const r = Math.min(255, intensity * 1.2);
        const g = Math.min(255, intensity * 0.4);
        const b = Math.min(255, intensity * 0.8 + 50);

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(w - 1, y, 1, 1);
      }

      t++;
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}
