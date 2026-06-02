"""
Band Pass Filter
=================
Passes frequencies within a specified range and attenuates frequencies outside that range.
Useful for isolating specific frequency bands in audio and signals.
"""

import numpy as np
from scipy.signal import butter, sosfilt, sosfreqz

FILTER_INFO = {
    "name": "Band Pass Filter",
    "description": "Passes frequencies within a specified range (between low and high cutoff) and attenuates frequencies outside. Ideal for isolating vocals, instruments, or specific frequency bands.",
    "category": "Frequency Filters",
    "icon": "arrows-horizontal",
    "color": "#10b981",
    "parameters": [
        {
            "name": "low_cutoff",
            "label": "Low Cutoff Frequency (Hz)",
            "type": "number",
            "default": 300,
            "min": 20,
            "max": 20000,
            "step": 10,
            "description": "Lower boundary of the pass band"
        },
        {
            "name": "high_cutoff",
            "label": "High Cutoff Frequency (Hz)",
            "type": "number",
            "default": 3000,
            "min": 20,
            "max": 20000,
            "step": 10,
            "description": "Upper boundary of the pass band"
        },
        {
            "name": "order",
            "label": "Filter Order",
            "type": "number",
            "default": 5,
            "min": 1,
            "max": 10,
            "step": 1,
            "description": "Higher order = steeper rolloff"
        }
    ],
    "visualization": {
        "show_frequency_response": True,
        "show_phase_response": True,
        "show_impulse_response": False
    }
}


def process(signal: np.ndarray, fs: int, low_cutoff: float = 300, high_cutoff: float = 3000, order: int = 5) -> np.ndarray:
    """
    Apply a band-pass Butterworth filter to the input signal.

    Parameters
    ----------
    signal : np.ndarray
        Input signal array.
    fs : int
        Sampling frequency in Hz.
    low_cutoff : float
        Lower cutoff frequency in Hz (default: 300).
    high_cutoff : float
        Upper cutoff frequency in Hz (default: 3000).
    order : int
        Filter order (default: 5).

    Returns
    -------
    np.ndarray
        Filtered signal.
    """
    nyquist = fs / 2.0
    low_cutoff = max(1, min(low_cutoff, nyquist - 2))
    high_cutoff = max(low_cutoff + 1, min(high_cutoff, nyquist - 1))
    low = low_cutoff / nyquist
    high = high_cutoff / nyquist
    sos = butter(order, [low, high], btype='band', output='sos')
    filtered = sosfilt(sos, signal)
    return filtered


def get_frequency_response(fs: int, low_cutoff: float = 300, high_cutoff: float = 3000, order: int = 5, num_points: int = 512):
    """
    Compute the frequency response of this filter configuration.
    """
    nyquist = fs / 2.0
    low_cutoff = max(1, min(low_cutoff, nyquist - 2))
    high_cutoff = max(low_cutoff + 1, min(high_cutoff, nyquist - 1))
    low = low_cutoff / nyquist
    high = high_cutoff / nyquist
    sos = butter(order, [low, high], btype='band', output='sos')
    w, h = sosfreqz(sos, worN=num_points, fs=fs)
    magnitude_db = 20 * np.log10(np.maximum(np.abs(h), 1e-10))
    phase_deg = np.degrees(np.angle(h))
    return w.tolist(), magnitude_db.tolist(), phase_deg.tolist()
