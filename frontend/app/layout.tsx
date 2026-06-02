import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Signal & Audio Filter Studio — Professional DSP Platform",
  description:
    "A professional Digital Signal Processing laboratory for audio and signal processing. Upload audio, apply filters, visualize FFT and spectrograms, compare results.",
  keywords: [
    "DSP",
    "audio processing",
    "signal processing",
    "FFT",
    "spectrogram",
    "digital filters",
    "Kalman filter",
    "audio filter",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="noise-bg antialiased">{children}</body>
    </html>
  );
}
