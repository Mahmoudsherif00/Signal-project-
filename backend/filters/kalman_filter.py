"""
Kalman Filter
==============
A 1D Kalman filter for signal denoising and state estimation.
Optimal for removing Gaussian noise while preserving signal dynamics.
"""

import numpy as np

FILTER_INFO = {
    "name": "Kalman Filter",
    "description": "A 1D Kalman filter for optimal signal denoising and state estimation. Removes Gaussian noise while preserving signal dynamics using a predict-update cycle.",
    "category": "Adaptive Filters",
    "icon": "brain",
    "color": "#f59e0b",
    "parameters": [
        {
            "name": "process_noise",
            "label": "Process Noise (Q)",
            "type": "number",
            "default": 0.001,
            "min": 0.0001,
            "max": 1.0,
            "step": 0.0001,
            "description": "Expected process noise variance — lower values = smoother output"
        },
        {
            "name": "measurement_noise",
            "label": "Measurement Noise (R)",
            "type": "number",
            "default": 0.1,
            "min": 0.001,
            "max": 10.0,
            "step": 0.001,
            "description": "Expected measurement noise variance — higher values = more smoothing"
        }
    ],
    "visualization": {
        "show_frequency_response": False,
        "show_phase_response": False,
        "show_impulse_response": False
    }
}


def process(signal: np.ndarray, fs: int, process_noise: float = 0.001, measurement_noise: float = 0.1) -> np.ndarray:
    """
    Apply a 1D Kalman filter to the input signal.

    Parameters
    ----------
    signal : np.ndarray
        Input signal array (noisy measurements).
    fs : int
        Sampling frequency in Hz (unused but required for interface consistency).
    process_noise : float
        Process noise covariance Q (default: 0.001).
    measurement_noise : float
        Measurement noise covariance R (default: 0.1).

    Returns
    -------
    np.ndarray
        Filtered (denoised) signal.
    """
    n = len(signal)
    filtered = np.zeros(n)

    # Initial state
    x_est = signal[0]  # state estimate
    p_est = 1.0        # error covariance estimate

    Q = process_noise
    R = measurement_noise

    for i in range(n):
        # Prediction step
        x_pred = x_est
        p_pred = p_est + Q

        # Update step
        kalman_gain = p_pred / (p_pred + R)
        x_est = x_pred + kalman_gain * (signal[i] - x_pred)
        p_est = (1 - kalman_gain) * p_pred

        filtered[i] = x_est

    return filtered
