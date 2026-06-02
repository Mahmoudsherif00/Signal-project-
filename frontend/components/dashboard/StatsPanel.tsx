"use client";

import { motion } from "framer-motion";
import { useAppStore } from "@/store/store";

/**
 * Statistics dashboard showing comprehensive signal metrics.
 */
export default function StatsPanel() {
  const { processingResult } = useAppStore();

  if (!processingResult) return null;

  const { original, processed, comparison } = processingResult.stats;

  const statGroups = [
    {
      title: "Amplitude",
      stats: [
        { label: "RMS", original: original.rms, processed: processed.rms, unit: "" },
        { label: "Peak", original: original.peak, processed: processed.peak, unit: "" },
        { label: "Min", original: original.minimum, processed: processed.minimum, unit: "" },
        { label: "Max", original: original.maximum, processed: processed.maximum, unit: "" },
      ],
    },
    {
      title: "Statistical",
      stats: [
        { label: "Mean", original: original.mean, processed: processed.mean, unit: "" },
        { label: "Variance", original: original.variance, processed: processed.variance, unit: "" },
        { label: "Std Dev", original: original.std_dev, processed: processed.std_dev, unit: "" },
        { label: "Crest Factor", original: original.crest_factor, processed: processed.crest_factor, unit: "" },
      ],
    },
    {
      title: "Energy",
      stats: [
        { label: "Energy", original: original.energy, processed: processed.energy, unit: "" },
        { label: "Power", original: original.power, processed: processed.power, unit: "" },
        { label: "Dyn. Range", original: original.dynamic_range_db, processed: processed.dynamic_range_db, unit: "dB" },
        { label: "ZCR", original: original.zero_crossing_rate, processed: processed.zero_crossing_rate, unit: "" },
      ],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Signal Statistics
      </h3>

      {/* Global comparison stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="SNR" value={`${comparison.snr_db} dB`} color="#10b981" />
        <StatCard label="Correlation" value={comparison.correlation.toFixed(4)} color="#06b6d4" />
        <StatCard label="Processing Time" value={`${(processingResult.processing_time * 1000).toFixed(1)} ms`} color="#f59e0b" />
      </div>

      {/* Detailed stats table */}
      {statGroups.map((group) => (
        <div key={group.title} className="mb-4">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            {group.title}
          </h4>
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-[11px] text-slate-500 font-medium py-2 px-3">Metric</th>
                  <th className="text-right text-[11px] text-cyan-500/70 font-medium py-2 px-3">Original</th>
                  <th className="text-right text-[11px] text-violet-500/70 font-medium py-2 px-3">Processed</th>
                </tr>
              </thead>
              <tbody>
                {group.stats.map((s) => (
                  <tr key={s.label} className="border-b border-slate-800/50 last:border-0">
                    <td className="py-2 px-3 text-slate-400 text-xs">{s.label}</td>
                    <td className="py-2 px-3 text-right text-cyan-300 font-mono text-xs">
                      {typeof s.original === "number" ? s.original.toFixed(4) : s.original}
                      {s.unit && <span className="text-slate-600 ml-1">{s.unit}</span>}
                    </td>
                    <td className="py-2 px-3 text-right text-violet-300 font-mono text-xs">
                      {typeof s.processed === "number" ? s.processed.toFixed(4) : s.processed}
                      {s.unit && <span className="text-slate-600 ml-1">{s.unit}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="glass-card p-3 text-center">
      <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-lg font-bold mono" style={{ color }}>
        {value}
      </p>
    </div>
  );
}
