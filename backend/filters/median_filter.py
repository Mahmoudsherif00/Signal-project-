"""
Median Filter
==============
A non-linear filter that replaces each sample with the median of neighboring samples.
Excellent for removing impulse noise (clicks, pops) while preserving edges.
"""

import numpy as np
from scipy.ndimage import median_filter as scipy_median_filter

FILTER_INFO = {
    "name": "Median Filter",
    "description": "A non-linear filter that replaces each sample with the median of its neighbors. Excellent for removing impulse noise (clicks, pops, spikes) while preserving sharp transitions.",
    "category": "Non-Linear Filters",
    "icon": "chart-bar",
    "color": "#ec4899",
    "parameters": [
        {
            "name": "kernel_size",
            "label": "Kernel Size",
            "type": "number",
            "default": 5,
            "min": 3,
            "max": 51,
            "step": 2,
            "description": "Size of the median window — must be odd. Larger = more smoothing."
        }
    ],
    "visualization": {
        "show_frequency_response": False,
        "show_phase_response": False,
        "show_impulse_response": False
    }
}


def process(signal: np.ndarray, fs: int, kernel_size: int = 5) -> np.ndarray:
    """
    Apply a median filter to the input signal.

    Parameters
    ----------
    signal : np.ndarray
        Input signal array.
    fs : int
        Sampling frequency in Hz (unused but required for interface consistency).
    kernel_size : int
        Size of the median window (default: 5). Must be odd.

    Returns
    -------
    np.ndarray
        Filtered signal.
    """
    # Ensure kernel size is odd
    kernel_size = int(kernel_size)
    if kernel_size % 2 == 0:
        kernel_size += 1
    kernel_size = max(3, kernel_size)

    filtered = scipy_median_filter(signal, size=kernel_size)
    return filtered
