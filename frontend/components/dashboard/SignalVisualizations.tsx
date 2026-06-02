"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";
import { useAppStore } from "@/store/store";

/**
 * Signal visualization section with Waveform, FFT, and Spectrogram tabs.
 */
export default function SignalVisualizations() {
  const { processingResult, activeTab, setActiveTab } = useAppStore();

  const tabs = [
    { id: "waveform", label: "Waveform" },
    { id: "fft", label: "FFT Spectrum" },
    { id: "spectrogram", label: "Spectrogram" },
    { id: "comparison", label: "Comparison" },
  ];

  if (!processingResult) {
    return (
      <div className="glass-card p-12 text-center">
        <svg className="w-12 h-12 mx-auto text-slate-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
        </svg>
        <p className="text-slate-500 font-medium">Upload audio and apply a filter to see visualizations</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Tab Bar */}
      <div className="flex gap-1 mb-4 p-1 bg-slate-900/50 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-cyan-500/20 text-cyan-300"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="glass-card p-6">
        {activeTab === "waveform" && <WaveformChart result={processingResult} />}
        {activeTab === "fft" && <FFTChart result={processingResult} />}
        {activeTab === "spectrogram" && <SpectrogramView result={processingResult} />}
        {activeTab === "comparison" && <ComparisonView result={processingResult} />}
      </div>
    </motion.div>
  );
}

function WaveformChart({ result }: { result: any }) {
  const data = useMemo(() => {
    const orig = result.waveform.original;
    const proc = result.waveform.processed;
    const maxLen = Math.min(orig.length, proc.length, 1000);
    const step = Math.max(1, Math.floor(orig.length / maxLen));

    return Array.from({ length: maxLen }, (_, i) => ({
      sample: i * step,
      original: orig[i * step] ?? 0,
      processed: proc[i * step] ?? 0,
    }));
  }, [result]);

  return (
    <div>
      <h4 className="text-sm font-semibold text-white mb-4">Time Domain — Waveform</h4>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="sample"
            stroke="#475569"
            tick={{ fontSize: 10, fill: "#64748b" }}
            label={{ value: "Sample", position: "insideBottom", offset: -5, fill: "#64748b", fontSize: 11 }}
          />
          <YAxis
            stroke="#475569"
            tick={{ fontSize: 10, fill: "#64748b" }}
            label={{ value: "Amplitude", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Line
            type="monotone"
            dataKey="original"
            stroke="#06b6d4"
            strokeWidth={1.5}
            dot={false}
            name="Original"
          />
          <Line
            type="monotone"
            dataKey="processed"
            stroke="#8b5cf6"
            strokeWidth={1.5}
            dot={false}
            name="Processed"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function FFTChart({ result }: { result: any }) {
  const data = useMemo(() => {
    const origFFT = result.fft.original;
    const procFFT = result.fft.processed;
    const maxLen = Math.min(origFFT.frequencies.length, 500);
    const step = Math.max(1, Math.floor(origFFT.frequencies.length / maxLen));

    return Array.from({ length: maxLen }, (_, i) => ({
      frequency: Math.round(origFFT.frequencies[i * step]),
      original: origFFT.power_db[i * step],
      processed: procFFT.power_db[i * step] ?? origFFT.power_db[i * step],
    }));
  }, [result]);

  return (
    <div>
      <h4 className="text-sm font-semibold text-white mb-4">Frequency Domain — FFT Power Spectrum</h4>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradViolet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="frequency"
            stroke="#475569"
            tick={{ fontSize: 10, fill: "#64748b" }}
            label={{ value: "Frequency (Hz)", position: "insideBottom", offset: -5, fill: "#64748b", fontSize: 11 }}
          />
          <YAxis
            stroke="#475569"
            tick={{ fontSize: 10, fill: "#64748b" }}
            label={{ value: "Power (dB)", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Area
            type="monotone"
            dataKey="original"
            stroke="#06b6d4"
            fill="url(#gradCyan)"
            strokeWidth={1.5}
            name="Original"
          />
          <Area
            type="monotone"
            dataKey="processed"
            stroke="#8b5cf6"
            fill="url(#gradViolet)"
            strokeWidth={1.5}
            name="Processed"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function SpectrogramView({ result }: { result: any }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-white mb-4">Spectrogram Analysis</h4>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { label: "Original", data: result.spectrograms.original },
          { label: "Processed", data: result.spectrograms.processed },
          { label: "Difference", data: result.spectrograms.difference },
        ].map((spec) => (
          <div key={spec.label} className="text-center">
            <p className="text-xs text-slate-400 mb-2 font-medium">{spec.label}</p>
            <div className="rounded-lg overflow-hidden border border-slate-800">
              <img
                src={`data:image/png;base64,${spec.data}`}
                alt={`${spec.label} Spectrogram`}
                className="w-full h-auto"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonView({ result }: { result: any }) {
  const stats = result.stats;
  const comparisonMetrics = [
    { label: "SNR", value: `${stats.comparison.snr_db} dB`, color: stats.comparison.snr_db > 0 ? "#10b981" : "#f43f5e" },
    { label: "Correlation", value: stats.comparison.correlation.toFixed(4), color: "#06b6d4" },
    { label: "RMS Change", value: `${stats.comparison.rms_change_db} dB`, color: stats.comparison.rms_change_db < 0 ? "#f59e0b" : "#10b981" },
    { label: "Energy Ratio", value: stats.comparison.energy_ratio.toFixed(4), color: "#8b5cf6" },
    { label: "Peak Reduction", value: `${stats.comparison.peak_reduction_db} dB`, color: "#ec4899" },
  ];

  return (
    <div>
      <h4 className="text-sm font-semibold text-white mb-4">Before vs After Comparison</h4>

      {/* Comparison metrics cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {comparisonMetrics.map((m) => (
          <div key={m.label} className="bg-slate-900/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{m.label}</p>
            <p className="text-lg font-bold mono" style={{ color: m.color }}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Side-by-side spectrograms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-2 font-medium text-center">Original</p>
          <div className="rounded-lg overflow-hidden border border-slate-800">
            <img
              src={`data:image/png;base64,${result.spectrograms.original}`}
              alt="Original Spectrogram"
              className="w-full"
            />
          </div>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-2 font-medium text-center">Processed</p>
          <div className="rounded-lg overflow-hidden border border-slate-800">
            <img
              src={`data:image/png;base64,${result.spectrograms.processed}`}
              alt="Processed Spectrogram"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
