"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import WaveBackground from "@/components/WaveBackground";
import FeatureCard from "@/components/FeatureCard";
import VisualizationPreview from "@/components/VisualizationPreview";
import Navbar from "@/components/Navbar";

export default function HomePage() {
  return (
    <main className="relative min-h-screen">
      <Navbar />

      {/* ===== Hero Section ===== */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <WaveBackground />

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950/80 via-transparent to-gray-950" />
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/10 via-transparent to-violet-900/10" />

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm font-medium mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Professional DSP Platform
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-none mb-6"
          >
            <span className="text-white">Signal &amp; Audio</span>
            <br />
            <span className="gradient-text">Filter Studio</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            A professional Digital Signal Processing laboratory. Upload audio,
            apply advanced filters, visualize FFT &amp; spectrograms, and compare
            results in real time.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link href="/dashboard" className="btn-primary text-base px-8 py-4 rounded-2xl">
              Open Dashboard
            </Link>
            <Link href="/explorer" className="btn-secondary text-base px-8 py-4 rounded-2xl">
              Explore Filters
            </Link>
          </motion.div>

          {/* Floating stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="flex flex-wrap gap-8 justify-center mt-16"
          >
            {[
              { value: "5+", label: "DSP Filters" },
              { value: "Real-time", label: "FFT Analysis" },
              { value: "Dynamic", label: "Filter Loading" },
              { value: "Pro", label: "Visualizations" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-1.5"
          >
            <div className="w-1.5 h-2.5 rounded-full bg-cyan-400" />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== Features Section ===== */}
      <section className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-title"
            >
              Powerful <span className="gradient-text">DSP Features</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="section-subtitle"
            >
              Everything you need for professional audio and signal processing
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<WaveIcon />}
              title="Audio Processing"
              description="Upload WAV, MP3, FLAC, or OGG files. Apply filters, compare original and processed audio side by side."
              color="#06b6d4"
              delay={0}
            />
            <FeatureCard
              icon={<BarChartIcon />}
              title="FFT Analysis"
              description="Compute and visualize Fast Fourier Transform. View amplitude spectrum, power spectrum, and frequency components."
              color="#8b5cf6"
              delay={0.1}
            />
            <FeatureCard
              icon={<GridIcon />}
              title="Spectrograms"
              description="Generate time-frequency spectrograms. Compare original, processed, and difference spectrograms."
              color="#10b981"
              delay={0.2}
            />
            <FeatureCard
              icon={<BrainIcon />}
              title="Kalman Filtering"
              description="Optimal state estimation and noise reduction using adaptive Kalman filtering with configurable noise parameters."
              color="#f59e0b"
              delay={0.3}
            />
            <FeatureCard
              icon={<FilterIcon />}
              title="Median Filtering"
              description="Non-linear impulse noise removal. Perfect for eliminating clicks, pops, and spikes from audio signals."
              color="#ec4899"
              delay={0.4}
            />
            <FeatureCard
              icon={<PlugIcon />}
              title="Dynamic Filter System"
              description="Drop a Python file into the filters folder and it appears everywhere automatically. Zero code changes needed."
              color="#06b6d4"
              delay={0.5}
            />
          </div>
        </div>
      </section>

      {/* ===== Visualization Preview ===== */}
      <section className="relative py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-title"
            >
              Live <span className="gradient-text">Visualizations</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="section-subtitle"
            >
              Interactive waveforms, FFT spectra, and real-time spectrograms
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <VisualizationPreview />
          </motion.div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="relative border-t border-white/5 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                <span className="text-lg font-bold text-white">Signal & Audio Filter Studio</span>
              </div>
              <p className="text-sm text-slate-500 max-w-md leading-relaxed">
                A professional DSP platform for audio and signal processing. 
                Built with FastAPI, Next.js, and advanced signal processing libraries.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
              <ul className="space-y-2.5">
                <li><Link href="/dashboard" className="text-sm text-slate-500 hover:text-cyan-400 transition-colors">Dashboard</Link></li>
                <li><Link href="/explorer" className="text-sm text-slate-500 hover:text-cyan-400 transition-colors">Filter Explorer</Link></li>
                <li><Link href="/developer" className="text-sm text-slate-500 hover:text-cyan-400 transition-colors">Developer Panel</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Technology</h4>
              <ul className="space-y-2.5">
                <li className="text-sm text-slate-500">FastAPI + Python</li>
                <li className="text-sm text-slate-500">Next.js + TypeScript</li>
                <li className="text-sm text-slate-500">NumPy + SciPy + Librosa</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-600">
              © {new Date().getFullYear()} Signal & Audio Filter Studio. Professional DSP Platform.
            </p>
            <p className="text-xs text-slate-600">
              Built with ♥ for Signal Processing Engineers
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

// ---- Inline SVG Icons ----
function WaveIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
    </svg>
  );
}

function BarChartIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}

function BrainIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
  );
}

function PlugIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}
