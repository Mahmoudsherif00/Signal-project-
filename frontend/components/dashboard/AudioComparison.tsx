"use client";

import { useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/store";
import { getAudioStreamUrl } from "@/services/api";

/**
 * Audio comparison section using native HTML5 audio players with canvas waveforms.
 * Shows original and processed audio side by side.
 */
export default function AudioComparison() {
  const { audioInfo, processingResult } = useAppStore();

  if (!audioInfo) return null;

  const originalUrl = getAudioStreamUrl(audioInfo.audio_id, "original");
  const processedUrl = processingResult
    ? getAudioStreamUrl(audioInfo.audio_id, "processed")
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        </svg>
        Audio Comparison
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AudioPlayer
          label="Original"
          url={originalUrl}
          waveformData={processingResult?.waveform.original}
          color="#06b6d4"
        />
        {processedUrl ? (
          <AudioPlayer
            label="Processed"
            url={processedUrl}
            waveformData={processingResult?.waveform.processed}
            color="#8b5cf6"
          />
        ) : (
          <div className="glass-card p-6 flex items-center justify-center text-center min-h-[140px]">
            <div>
              <svg className="w-8 h-8 mx-auto text-slate-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              <p className="text-sm text-slate-500">Apply a filter to hear the processed audio</p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function AudioPlayer({
  label,
  url,
  waveformData,
  color,
}: {
  label: string;
  url: string;
  waveformData?: number[];
  color: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw mini waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !waveformData || waveformData.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.scale(dpr, dpr);

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const centerY = h / 2;
    const data = waveformData;
    const step = w / data.length;

    ctx.clearRect(0, 0, w, h);

    // Draw waveform bars
    for (let i = 0; i < data.length; i++) {
      const x = i * step;
      const amplitude = Math.abs(data[i]) * centerY * 0.9;

      const gradient = ctx.createLinearGradient(x, centerY - amplitude, x, centerY + amplitude);
      gradient.addColorStop(0, color + "cc");
      gradient.addColorStop(0.5, color + "88");
      gradient.addColorStop(1, color + "cc");

      ctx.fillStyle = gradient;
      ctx.fillRect(x, centerY - amplitude, Math.max(step - 0.5, 1), amplitude * 2);
    }
  }, [waveformData, color]);

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
        <span className="text-sm font-medium text-white">{label}</span>
      </div>

      {/* Waveform canvas */}
      <div className="relative h-16 mb-3 rounded-lg overflow-hidden bg-slate-900/50">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      {/* HTML5 Audio Player */}
      <audio controls className="w-full h-8 opacity-80" style={{ filter: "invert(1) hue-rotate(180deg)" }}>
        <source src={url} type="audio/wav" />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}
