"""
FFT Analysis Engine
====================
Computes Fast Fourier Transform and related frequency-domain analyses.
"""

import numpy as np
from typing import Dict, List, Tuple


def compute_fft(signal: np.ndarray, fs: int, max_points: int = 2048) -> Dict:
    """
    Compute the FFT of a signal.

    Parameters
    ----------
    signal : np.ndarray
        Input time-domain signal.
    fs : int
        Sampling frequency.
    max_points : int
        Maximum number of frequency points to return.

    Returns
    -------
    dict
        Dictionary with frequency, magnitude, phase, and power data.
    """
    n = len(signal)
    # Use next power of 2 for efficiency
    nfft = min(2 ** int(np.ceil(np.log2(n))), 2 ** 16)

    # Compute FFT
    fft_result = np.fft.rfft(signal, n=nfft)
    frequencies = np.fft.rfftfreq(nfft, d=1.0 / fs)

    # Magnitude spectrum
    magnitude = np.abs(fft_result) * 2.0 / n
    magnitude[0] /= 2  # DC component

    # Power spectrum (dB)
    power_db = 20 * np.log10(np.maximum(magnitude, 1e-10))

    # Phase
    phase = np.angle(fft_result)

    # Downsample if too many points
    if len(frequencies) > max_points:
        indices = np.linspace(0, len(frequencies) - 1, max_points, dtype=int)
        frequencies = frequencies[indices]
        magnitude = magnitude[indices]
        power_db = power_db[indices]
        phase = phase[indices]

    return {
        "frequencies": frequencies.tolist(),
        "magnitude": magnitude.tolist(),
        "power_db": power_db.tolist(),
        "phase": phase.tolist(),
        "num_points": len(frequencies),
        "frequency_resolution": float(fs / nfft),
        "max_frequency": float(fs / 2),
    }


def compute_fft_comparison(original: np.ndarray, processed: np.ndarray, fs: int) -> Dict:
    """
    Compute FFT for both original and processed signals for comparison.
    """
    original_fft = compute_fft(original, fs)
    processed_fft = compute_fft(processed, fs)

    # Compute difference in magnitude
    min_len = min(len(original_fft["magnitude"]), len(processed_fft["magnitude"]))
    orig_mag = np.array(original_fft["magnitude"][:min_len])
    proc_mag = np.array(processed_fft["magnitude"][:min_len])
    difference = (proc_mag - orig_mag).tolist()

    return {
        "original": original_fft,
        "processed": processed_fft,
        "difference": {
            "frequencies": original_fft["frequencies"][:min_len],
            "magnitude_diff": difference,
        }
    }


def find_dominant_frequencies(signal: np.ndarray, fs: int, num_peaks: int = 10) -> List[Dict]:
    """
    Find the dominant frequencies in a signal.

    Returns
    -------
    list
        List of dicts with frequency, magnitude, and power for each peak.
    """
    fft_data = compute_fft(signal, fs, max_points=8192)
    magnitude = np.array(fft_data["magnitude"])
    frequencies = np.array(fft_data["frequencies"])

    # Find peaks (local maxima)
    peaks = []
    for i in range(1, len(magnitude) - 1):
        if magnitude[i] > magnitude[i - 1] and magnitude[i] > magnitude[i + 1]:
            peaks.append((frequencies[i], magnitude[i]))

    # Sort by magnitude, take top N
    peaks.sort(key=lambda x: x[1], reverse=True)
    top_peaks = peaks[:num_peaks]

    return [
        {"frequency": round(f, 2), "magnitude": round(m, 6)}
        for f, m in top_peaks
    ]
