"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { getDebugInfo, reloadFilters } from "@/services/api";
import type { FilterData } from "@/services/api";

interface DebugData {
  total_loaded: number;
  filters: FilterData[];
  errors: Array<{ module: string; file: string; error: string; traceback: string }>;
  filters_directory: string;
}

export default function DeveloperPage() {
  const [debugData, setDebugData] = useState<DebugData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await getDebugInfo();
      setDebugData(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleReload = async () => {
    try {
      setReloading(true);
      await reloadFilters();
      await load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setReloading(false);
    }
  };

  return (
    <main className="min-h-screen">
      <Navbar />

      <div className="pt-20 px-4 md:px-6 pb-16 max-w-[1200px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-end justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-white">
              Developer <span className="gradient-text">Panel</span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Debug filter loading, view module info, and monitor performance
            </p>
          </div>
          <button
            onClick={handleReload}
            disabled={reloading}
            className="btn-secondary flex items-center gap-2"
          >
            {reloading ? (
              <div className="w-4 h-4 border-2 border-slate-500 border-t-cyan-400 rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
            Reload Filters
          </button>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-4 mb-6 border-red-500/30 bg-red-500/5"
          >
            <p className="text-sm text-red-400">
              <span className="font-semibold">Error:</span> {error}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Make sure the backend is running on http://localhost:8000
            </p>
          </motion.div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 glass-card animate-shimmer rounded-xl" />
            ))}
          </div>
        ) : debugData ? (
          <div className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Filters Loaded" value={debugData.total_loaded} color="#06b6d4" />
              <StatCard label="Load Errors" value={debugData.errors.length} color={debugData.errors.length > 0 ? "#f43f5e" : "#10b981"} />
              <StatCard label="Filters Directory" value={debugData.filters_directory.split(/[/\\]/).pop() || ""} color="#8b5cf6" isText />
              <StatCard label="Status" value={debugData.errors.length === 0 ? "Healthy" : "Warnings"} color={debugData.errors.length === 0 ? "#10b981" : "#f59e0b"} isText />
            </div>

            {/* Loaded Filters Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card overflow-hidden"
            >
              <div className="p-4 border-b border-slate-800">
                <h3 className="text-sm font-semibold text-white">Loaded Filter Modules</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-900/50">
                      <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">Module</th>
                      <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">Name</th>
                      <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">Category</th>
                      <th className="text-left text-xs text-slate-500 font-medium py-2.5 px-4">File</th>
                      <th className="text-right text-xs text-slate-500 font-medium py-2.5 px-4">Calls</th>
                      <th className="text-right text-xs text-slate-500 font-medium py-2.5 px-4">Total Time</th>
                      <th className="text-right text-xs text-slate-500 font-medium py-2.5 px-4">Last Time</th>
                      <th className="text-right text-xs text-slate-500 font-medium py-2.5 px-4">Params</th>
                    </tr>
                  </thead>
                  <tbody>
                    {debugData.filters.map((f) => (
                      <tr key={f.module_name} className="border-t border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 px-4 font-mono text-xs text-cyan-300">{f.module_name}</td>
                        <td className="py-2.5 px-4 text-white text-xs">{f.info.name}</td>
                        <td className="py-2.5 px-4 text-xs">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ background: `${f.info.color}15`, color: f.info.color }}>
                            {f.info.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-slate-500 truncate max-w-[200px]">
                          {f.file_path.split(/[/\\]/).pop()}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-400">{f.metrics.call_count}</td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-400">
                          {(f.metrics.total_exec_time * 1000).toFixed(2)} ms
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-400">
                          {(f.metrics.last_exec_time * 1000).toFixed(2)} ms
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-400">{f.info.parameters.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* Errors */}
            {debugData.errors.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-4 border-red-500/20"
              >
                <h3 className="text-sm font-semibold text-red-400 mb-3">Load Errors</h3>
                <div className="space-y-3">
                  {debugData.errors.map((err, i) => (
                    <div key={i} className="bg-red-500/5 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-red-300">{err.module}</span>
                        <span className="text-xs text-slate-600">{err.file}</span>
                      </div>
                      <p className="text-xs text-red-400">{err.error}</p>
                      <details className="mt-2">
                        <summary className="text-[10px] text-slate-600 cursor-pointer">Traceback</summary>
                        <pre className="text-[10px] text-slate-500 mt-1 overflow-x-auto whitespace-pre-wrap">
                          {err.traceback}
                        </pre>
                      </details>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Raw JSON */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-4"
            >
              <details>
                <summary className="text-sm font-semibold text-white cursor-pointer">Raw Debug Data (JSON)</summary>
                <pre className="mt-3 p-4 bg-slate-900 rounded-xl text-xs text-slate-400 overflow-x-auto font-mono max-h-[400px] overflow-y-auto">
                  {JSON.stringify(debugData, null, 2)}
                </pre>
              </details>
            </motion.div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  color,
  isText = false,
}: {
  label: string;
  value: number | string;
  color: string;
  isText?: boolean;
}) {
  return (
    <div className="glass-card p-4 text-center">
      <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">{label}</p>
      <p
        className={`font-bold ${isText ? "text-sm" : "text-2xl"} mono`}
        style={{ color }}
      >
        {value}
      </p>
    </div>
  );
}
