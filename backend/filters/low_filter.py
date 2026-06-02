"""
Low Pass Filter
================
Removes high-frequency components from a signal using a Butterworth low-pass filter.
Useful for anti-aliasing, noise reduction, and smoothing.
"""

import numpy as np
from scipy.signal import butter, sosfilt, sosfreqz

FILTER_INFO = {
    "name": "Low Pass Filter",
    "description": "Removes high-frequency components above the cutoff frequency using a Butterworth low-pass filter. Ideal for anti-aliasing, noise reduction, and signal smoothing.",
    "category": "Frequency Filters",
    "icon": "arrow-down",
    "color": "#8b5cf6",
    "parameters": [
        {
            "name": "cutoff",
            "label": "Cutoff Frequency (Hz)",
            "type": "number",
            "default": 3000,
            "min": 20,
            "max": 20000,
            "step": 10,
            "description": "Frequencies above this value will be attenuated"
        },
        {
            "name": "order",
            "label": "Filter Order",
            "type": "number",
            "default": 5,
            "min": 1,
            "max": 10,
            "step": 1,
            "description": "Higher order = steeper rolloff but more phase distortion"
        }
    ],
    "visualization": {
        "show_frequency_response": True,
        "show_phase_response": True,
        "show_impulse_response": False
    }
}


def process(signal: np.ndarray, fs: int, cutoff: float = 3000, order: int = 5) -> np.ndarray:
    """
    Apply a low-pass Butterworth filter to the input signal.

    Parameters
    ----------
    signal : np.ndarray
        Input signal array.
    fs : int
        Sampling frequency in Hz.
    cutoff : float
        Cutoff frequency in Hz (default: 3000).
    order : int
        Filter order (default: 5).

    Returns
    -------
    np.ndarray
        Filtered signal.
    """
    nyquist = fs / 2.0
    cutoff = max(1, min(cutoff, nyquist - 1))
    normalized_cutoff = cutoff / nyquist
    sos = butter(order, normalized_cutoff, btype='low', output='sos')
    filtered = sosfilt(sos, signal)
    return filtered


def get_frequency_response(fs: int, cutoff: float = 3000, order: int = 5, num_points: int = 512):
    """
    Compute the frequency response of this filter configuration.
    """
    nyquist = fs / 2.0
    cutoff = max(1, min(cutoff, nyquist - 1))
    normalized_cutoff = cutoff / nyquist
    sos = butter(order, normalized_cutoff, btype='low', output='sos')
    w, h = sosfreqz(sos, worN=num_points, fs=fs)
    magnitude_db = 20 * np.log10(np.maximum(np.abs(h), 1e-10))
    phase_deg = np.degrees(np.angle(h))
    return w.tolist(), magnitude_db.tolist(), phase_deg.tolist()
