"""
High Pass Filter
=================
Removes low-frequency components from a signal using a Butterworth high-pass filter.
Useful for removing DC offset, bass rumble, and low-frequency noise.
"""

import numpy as np
from scipy.signal import butter, sosfilt, sosfreqz

FILTER_INFO = {
    "name": "High Pass Filter",
    "description": "Removes low-frequency components below the cutoff frequency using a Butterworth high-pass filter. Ideal for eliminating DC offset, bass rumble, and low-frequency noise.",
    "category": "Frequency Filters",
    "icon": "arrow-up",
    "color": "#06b6d4",
    "parameters": [
        {
            "name": "cutoff",
            "label": "Cutoff Frequency (Hz)",
            "type": "number",
            "default": 1000,
            "min": 20,
            "max": 20000,
            "step": 10,
            "description": "Frequencies below this value will be attenuated"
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


def process(signal: np.ndarray, fs: int, cutoff: float = 1000, order: int = 5) -> np.ndarray:
    """
    Apply a high-pass Butterworth filter to the input signal.

    Parameters
    ----------
    signal : np.ndarray
        Input signal array.
    fs : int
        Sampling frequency in Hz.
    cutoff : float
        Cutoff frequency in Hz (default: 1000).
    order : int
        Filter order (default: 5).

    Returns
    -------
    np.ndarray
        Filtered signal.
    """
    nyquist = fs / 2.0
    # Clamp cutoff to valid range
    cutoff = max(1, min(cutoff, nyquist - 1))
    normalized_cutoff = cutoff / nyquist
    sos = butter(order, normalized_cutoff, btype='high', output='sos')
    filtered = sosfilt(sos, signal)
    return filtered


def get_frequency_response(fs: int, cutoff: float = 1000, order: int = 5, num_points: int = 512):
    """
    Compute the frequency response of this filter configuration.

    Returns
    -------
    tuple
        (frequencies, magnitude_db, phase_degrees)
    """
    nyquist = fs / 2.0
    cutoff = max(1, min(cutoff, nyquist - 1))
    normalized_cutoff = cutoff / nyquist
    sos = butter(order, normalized_cutoff, btype='high', output='sos')
    w, h = sosfreqz(sos, worN=num_points, fs=fs)
    magnitude_db = 20 * np.log10(np.maximum(np.abs(h), 1e-10))
    phase_deg = np.degrees(np.angle(h))
    return w.tolist(), magnitude_db.tolist(), phase_deg.tolist()
