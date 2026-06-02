"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { uploadAudio } from "@/services/api";
import { useAppStore } from "@/store/store";

export default function UploadZone() {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setAudioInfo, setUploading, isUploading } = useAppStore();

  const ALLOWED = [".wav", ".mp3", ".flac", ".ogg"];

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (!ALLOWED.includes(ext)) {
        setError(`Unsupported format: ${ext}. Use WAV, MP3, FLAC, or OGG.`);
        return;
      }

      if (file.size > 100 * 1024 * 1024) {
        setError("File too large. Maximum 100MB.");
        return;
      }

      try {
        setUploading(true, 0);
        const result = await uploadAudio(file);
        setAudioInfo(result.audio);
        setUploading(false);
      } catch (err: any) {
        setError(err.message || "Upload failed");
        setUploading(false);
      }
    },
    [setAudioInfo, setUploading]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`relative glass-card p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? "border-cyan-400 bg-cyan-500/5 shadow-[0_0_40px_rgba(6,182,212,0.2)]"
            : "hover:border-slate-600"
        }`}
        onClick={() => {
          const input = document.createElement("input");
          input.type = "file";
          input.accept = ".wav,.mp3,.flac,.ogg";
          input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) handleFile(file);
          };
          input.click();
        }}
      >
        <AnimatePresence mode="wait">
          {isUploading ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-4"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-cyan-500/30 border-t-cyan-400 animate-spin" />
              <p className="text-cyan-300 font-medium">Processing audio...</p>
              <p className="text-sm text-slate-500 mt-1">Analyzing signal data</p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-4"
            >
              <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-colors duration-300 ${
                isDragging ? "bg-cyan-500/20" : "bg-slate-800"
              }`}>
                <svg
                  className={`w-8 h-8 transition-colors ${isDragging ? "text-cyan-400" : "text-slate-500"}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-white font-semibold mb-1">
                {isDragging ? "Drop your audio file here" : "Drag & drop audio file"}
              </p>
              <p className="text-sm text-slate-500">
                or click to browse — WAV, MP3, FLAC, OGG (max 100MB)
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-400 mt-3"
          >
            {error}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
