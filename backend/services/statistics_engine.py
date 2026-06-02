"""
Signal Statistics Engine
=========================
Computes comprehensive signal statistics for DSP analysis.
"""

import numpy as np
from typing import Dict, Optional


def compute_statistics(signal: np.ndarray, fs: int) -> Dict:
    """
    Compute a comprehensive set of signal statistics.

    Parameters
    ----------
    signal : np.ndarray
        Input signal.
    fs : int
        Sampling frequency.

    Returns
    -------
    dict
        Dictionary of computed statistics.
    """
    n = len(signal)

    # Basic stats
    mean_val = float(np.mean(signal))
    variance = float(np.var(signal))
    std_dev = float(np.std(signal))

    # Peak values
    peak = float(np.max(np.abs(signal)))
    minimum = float(np.min(signal))
    maximum = float(np.max(signal))

    # Energy and Power
    energy = float(np.sum(signal ** 2))
    power = energy / n if n > 0 else 0.0

    # RMS
    rms = float(np.sqrt(power))

    # Dynamic Range (in dB)
    if peak > 0:
        dynamic_range = float(20 * np.log10(peak / max(np.min(np.abs(signal[signal != 0])), 1e-10)))
    else:
        dynamic_range = 0.0

    # Zero Crossing Rate
    zero_crossings = int(np.sum(np.abs(np.diff(np.sign(signal))) > 0))
    zcr = zero_crossings / n if n > 0 else 0.0

    # Crest Factor (peak / RMS)
    crest_factor = float(peak / rms) if rms > 0 else 0.0

    # Duration
    duration = n / fs if fs > 0 else 0.0

    return {
        "rms": round(rms, 6),
        "mean": round(mean_val, 6),
        "variance": round(variance, 6),
        "std_dev": round(std_dev, 6),
        "peak": round(peak, 6),
        "minimum": round(minimum, 6),
        "maximum": round(maximum, 6),
        "energy": round(energy, 4),
        "power": round(power, 6),
        "dynamic_range_db": round(dynamic_range, 2),
        "zero_crossing_rate": round(zcr, 6),
        "zero_crossings": zero_crossings,
        "crest_factor": round(crest_factor, 4),
        "num_samples": n,
        "sample_rate": fs,
        "duration_seconds": round(duration, 4),
    }


def compute_snr(original: np.ndarray, processed: np.ndarray) -> float:
    """
    Compute Signal-to-Noise Ratio assuming the difference is noise.

    SNR = 10 * log10(signal_power / noise_power)
    """
    min_len = min(len(original), len(processed))
    orig = original[:min_len]
    proc = processed[:min_len]

    noise = orig - proc
    signal_power = np.mean(orig ** 2)
    noise_power = np.mean(noise ** 2)

    if noise_power < 1e-20:
        return 100.0  # Essentially no noise

    snr = 10 * np.log10(signal_power / noise_power)
    return round(float(snr), 2)


def compute_comparison_stats(original: np.ndarray, processed: np.ndarray, fs: int) -> Dict:
    """
    Compute statistics for both original and processed signals with comparison metrics.
    """
    orig_stats = compute_statistics(original, fs)
    proc_stats = compute_statistics(processed, fs)
    snr = compute_snr(original, processed)

    # Correlation
    min_len = min(len(original), len(processed))
    correlation = float(np.corrcoef(original[:min_len], processed[:min_len])[0, 1])

    return {
        "original": orig_stats,
        "processed": proc_stats,
        "comparison": {
            "snr_db": snr,
            "correlation": round(correlation, 6),
            "rms_change_db": round(
                20 * np.log10(max(proc_stats["rms"], 1e-10) / max(orig_stats["rms"], 1e-10)), 2
            ),
            "energy_ratio": round(
                proc_stats["energy"] / max(orig_stats["energy"], 1e-10), 4
            ),
            "peak_reduction_db": round(
                20 * np.log10(max(proc_stats["peak"], 1e-10) / max(orig_stats["peak"], 1e-10)), 2
            ),
        }
    }
