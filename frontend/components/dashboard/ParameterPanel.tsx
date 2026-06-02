"use client";

import { motion } from "framer-motion";
import { useAppStore } from "@/store/store";
import { applyFilter } from "@/services/api";

/**
 * Dynamically generates UI controls based on the selected filter's FILTER_INFO.parameters.
 * No hardcoded controls — everything is driven by the filter metadata.
 */
export default function ParameterPanel() {
  const {
    selectedFilter,
    filterParams,
    setFilterParam,
    resetFilterParams,
    audioInfo,
    isProcessing,
    setProcessing,
    setProcessingResult,
  } = useAppStore();

  if (!selectedFilter) {
    return (
      <div className="glass-card p-6 text-center">
        <svg className="w-10 h-10 mx-auto text-slate-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        <p className="text-sm text-slate-500">Select a filter to configure parameters</p>
      </div>
    );
  }

  const handleApply = async () => {
    if (!audioInfo || !selectedFilter) return;

    try {
      setProcessing(true);
      const result = await applyFilter(
        selectedFilter.module_name,
        audioInfo.audio_id,
        filterParams
      );
      setProcessingResult(result);
    } catch (err: any) {
      console.error("Filter error:", err);
      setProcessing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: selectedFilter.info.color }}
            />
            {selectedFilter.info.name}
          </h3>
          <p className="text-xs text-slate-500 mt-1">{selectedFilter.info.category}</p>
        </div>
        <button
          onClick={() => resetFilterParams(selectedFilter)}
          className="text-xs text-slate-500 hover:text-cyan-400 transition-colors"
        >
          Reset defaults
        </button>
      </div>

      {/* Dynamic Parameters */}
      <div className="space-y-5">
        {selectedFilter.info.parameters.map((param) => (
          <div key={param.name}>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-300">
                {param.label || param.name}
              </label>
              <span className="text-sm font-mono text-cyan-400">
                {filterParams[param.name] ?? param.default}
              </span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={param.min}
              max={param.max}
              step={param.step}
              value={filterParams[param.name] ?? param.default}
              onChange={(e) =>
                setFilterParam(param.name, parseFloat(e.target.value))
              }
              className="w-full"
            />

            {/* Min/Max labels */}
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-slate-600">{param.min}</span>
              <span className="text-[10px] text-slate-600">{param.max}</span>
            </div>

            {/* Description */}
            {param.description && (
              <p className="text-[11px] text-slate-600 mt-1">{param.description}</p>
            )}
          </div>
        ))}
      </div>

      {/* Apply Button */}
      <button
        onClick={handleApply}
        disabled={!audioInfo || isProcessing}
        className={`w-full mt-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
          !audioInfo || isProcessing
            ? "bg-slate-800 text-slate-600 cursor-not-allowed"
            : "btn-primary"
        }`}
      >
        {isProcessing ? (
          <span className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing...
          </span>
        ) : (
          "Apply Filter"
        )}
      </button>

      {!audioInfo && (
        <p className="text-[11px] text-slate-600 text-center mt-2">
          Upload an audio file first
        </p>
      )}
    </motion.div>
  );
}
