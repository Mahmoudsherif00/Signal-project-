"use client";

import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import UploadZone from "@/components/dashboard/UploadZone";
import FilterLibrary from "@/components/dashboard/FilterLibrary";
import ParameterPanel from "@/components/dashboard/ParameterPanel";
import AudioComparison from "@/components/dashboard/AudioComparison";
import SignalVisualizations from "@/components/dashboard/SignalVisualizations";
import StatsPanel from "@/components/dashboard/StatsPanel";
import { useAppStore } from "@/store/store";
import { getAudioDownloadUrl } from "@/services/api";

export default function DashboardPage() {
  const { audioInfo, processingResult } = useAppStore();

  return (
    <main className="min-h-screen">
      <Navbar />

      <div className="pt-20 px-4 md:px-6 pb-16 max-w-[1600px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white">
            DSP <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload audio, apply filters, and analyze signal transformations
          </p>
        </motion.div>

        {/* Audio info bar */}
        {audioInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="glass-card p-4 mb-6 flex flex-wrap items-center gap-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{audioInfo.filename}</p>
                <p className="text-xs text-slate-500">
                  {audioInfo.sample_rate} Hz · {audioInfo.duration.toFixed(2)}s · {audioInfo.num_samples.toLocaleString()} samples
                </p>
              </div>
            </div>

            {processingResult && (
              <>
                <div className="h-8 w-px bg-slate-800" />
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-xs text-slate-400">
                    Filtered with <span className="text-white font-medium">{processingResult.filter}</span>
                    {" · "}
                    <span className="text-cyan-400">{(processingResult.processing_time * 1000).toFixed(1)}ms</span>
                  </span>
                </div>
                <a
                  href={getAudioDownloadUrl(audioInfo.audio_id)}
                  className="ml-auto text-xs px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 transition-colors font-medium"
                  download
                >
                  ↓ Download Processed
                </a>
              </>
            )}
          </motion.div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left sidebar: Upload + Filters + Params */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <UploadZone />
            <FilterLibrary />
            <ParameterPanel />
          </div>

          {/* Main content: Visualizations */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            <AudioComparison />
            <SignalVisualizations />
            <StatsPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
