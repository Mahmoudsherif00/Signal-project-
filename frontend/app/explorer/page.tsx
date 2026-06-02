"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Navbar from "@/components/Navbar";
import { getFilters, getFrequencyResponse } from "@/services/api";
import type { FilterData, FrequencyResponse } from "@/services/api";

export default function FilterExplorerPage() {
  const [filters, setFiltersState] = useState<FilterData[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<FilterData | null>(null);
  const [freqResponse, setFreqResponse] = useState<FrequencyResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getFilters();
        setFiltersState(data.filters);
        if (data.filters.length > 0) {
          setSelectedFilter(data.filters[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Load frequency response when filter changes
  useEffect(() => {
    if (!selectedFilter) return;
    if (!selectedFilter.info.visualization?.show_frequency_response) {
      setFreqResponse(null);
      return;
    }

    const params: Record<string, number> = {};
    selectedFilter.info.parameters.forEach((p) => {
      params[p.name] = p.default;
    });

    getFrequencyResponse(selectedFilter.module_name, 44100, params)
      .then(setFreqResponse)
      .catch(() => setFreqResponse(null));
  }, [selectedFilter]);

  return (
    <main className="min-h-screen">
      <Navbar />

      <div className="pt-20 px-4 md:px-6 pb-16 max-w-[1400px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white">
            Filter <span className="gradient-text">Explorer</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse, inspect, and test all dynamically loaded DSP filters
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Filter list */}
          <div className="lg:col-span-4 space-y-3">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-20 glass-card animate-shimmer rounded-xl" />
                ))
              : filters.map((filter, i) => (
                  <motion.div
                    key={filter.module_name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedFilter(filter)}
                    className={`glass-card p-4 cursor-pointer transition-all duration-300 ${
                      selectedFilter?.module_name === filter.module_name
                        ? "border-cyan-500/50 bg-cyan-500/5"
                        : "hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${filter.info.color}15` }}
                      >
                        <div className="w-3 h-3 rounded-full" style={{ background: filter.info.color }} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-white truncate">{filter.info.name}</h4>
                        <p className="text-xs text-slate-500">{filter.info.category}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
          </div>

          {/* Filter Details */}
          <div className="lg:col-span-8 space-y-6">
            {selectedFilter ? (
              <>
                {/* Info card */}
                <motion.div
                  key={selectedFilter.module_name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-start gap-4 mb-6">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${selectedFilter.info.color}15` }}
                    >
                      <div className="w-5 h-5 rounded-full" style={{ background: selectedFilter.info.color }} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">{selectedFilter.info.name}</h2>
                      <p className="text-sm text-slate-400 mt-1">{selectedFilter.info.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <span
                          className="text-xs px-3 py-1 rounded-full font-medium"
                          style={{
                            background: `${selectedFilter.info.color}15`,
                            color: selectedFilter.info.color,
                          }}
                        >
                          {selectedFilter.info.category}
                        </span>
                        <span className="text-xs text-slate-600 mono">
                          {selectedFilter.module_name}.py
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Parameters table */}
                  <h3 className="text-sm font-semibold text-white mb-3">Parameters</h3>
                  <div className="overflow-hidden rounded-xl border border-slate-800">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-900/50">
                          <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">Name</th>
                          <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">Type</th>
                          <th className="text-right text-xs text-slate-500 font-medium py-2.5 px-4">Default</th>
                          <th className="text-right text-xs text-slate-500 font-medium py-2.5 px-4">Range</th>
                          <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedFilter.info.parameters.map((p) => (
                          <tr key={p.name} className="border-t border-slate-800/50">
                            <td className="py-2.5 px-4 text-white font-mono text-xs">{p.name}</td>
                            <td className="py-2.5 px-4 text-slate-400 text-xs">{p.type}</td>
                            <td className="py-2.5 px-4 text-right text-cyan-300 font-mono text-xs">{p.default}</td>
                            <td className="py-2.5 px-4 text-right text-slate-500 font-mono text-xs">
                              {p.min} — {p.max}
                            </td>
                            <td className="py-2.5 px-4 text-slate-500 text-xs">{p.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>

                {/* Frequency Response */}
                {freqResponse && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card p-6"
                  >
                    <h3 className="text-sm font-semibold text-white mb-4">Frequency Response</h3>
                    <FrequencyResponseChart data={freqResponse} />
                  </motion.div>
                )}

                {/* Module info */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="glass-card p-6"
                >
                  <h3 className="text-sm font-semibold text-white mb-3">Module Info</h3>
                  <div className="space-y-2">
                    <InfoRow label="Module" value={selectedFilter.module_name} />
                    <InfoRow label="Source File" value={selectedFilter.file_path.split(/[/\\]/).pop() || ""} />
                    <InfoRow label="Call Count" value={String(selectedFilter.metrics.call_count)} />
                    <InfoRow label="Total Exec Time" value={`${(selectedFilter.metrics.total_exec_time * 1000).toFixed(2)} ms`} />
                    <InfoRow label="Last Exec Time" value={`${(selectedFilter.metrics.last_exec_time * 1000).toFixed(2)} ms`} />
                  </div>
                </motion.div>
              </>
            ) : (
              <div className="glass-card p-12 text-center">
                <p className="text-slate-500">Select a filter to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function FrequencyResponseChart({ data }: { data: FrequencyResponse }) {
  const chartData = data.frequencies.map((f, i) => ({
    frequency: Math.round(f),
    magnitude: data.magnitude_db[i],
    phase: data.phase_degrees[i],
  }));

  // Downsample for performance
  const step = Math.max(1, Math.floor(chartData.length / 500));
  const downsampled = chartData.filter((_, i) => i % step === 0);

  return (
    <div className="space-y-4">
      {/* Magnitude */}
      <div>
        <p className="text-xs text-slate-400 mb-2">Magnitude Response (dB)</p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={downsampled}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="frequency"
              stroke="#475569"
              tick={{ fontSize: 10, fill: "#64748b" }}
              label={{ value: "Hz", position: "insideBottomRight", offset: -5, fill: "#64748b", fontSize: 10 }}
            />
            <YAxis stroke="#475569" tick={{ fontSize: 10, fill: "#64748b" }} />
            <Tooltip
              contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", fontSize: "11px" }}
            />
            <Line type="monotone" dataKey="magnitude" stroke="#06b6d4" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Phase */}
      <div>
        <p className="text-xs text-slate-400 mb-2">Phase Response (degrees)</p>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={downsampled}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="frequency" stroke="#475569" tick={{ fontSize: 10, fill: "#64748b" }} />
            <YAxis stroke="#475569" tick={{ fontSize: 10, fill: "#64748b" }} />
            <Tooltip
              contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", fontSize: "11px" }}
            />
            <Line type="monotone" dataKey="phase" stroke="#8b5cf6" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-slate-800/50 last:border-0">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-xs text-white font-mono">{value}</span>
    </div>
  );
}
