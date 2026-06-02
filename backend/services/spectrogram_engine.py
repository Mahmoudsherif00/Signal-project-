"""
Spectrogram Engine
===================
Generates spectrogram visualizations using librosa STFT.
Returns base64-encoded images for frontend display.
"""

import base64
import io
from typing import Dict, Optional

import librosa
import librosa.display
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend
import matplotlib.pyplot as plt
import numpy as np


# Professional dark color scheme for spectrograms
SPECTROGRAM_STYLE = {
    "figure.facecolor": "#0f172a",
    "axes.facecolor": "#0f172a",
    "axes.edgecolor": "#334155",
    "axes.labelcolor": "#e2e8f0",
    "text.color": "#e2e8f0",
    "xtick.color": "#94a3b8",
    "ytick.color": "#94a3b8",
}


def generate_spectrogram(
    signal: np.ndarray,
    fs: int,
    n_fft: int = 2048,
    hop_length: int = 512,
    title: str = "Spectrogram",
    cmap: str = "magma",
    figsize: tuple = (10, 4),
) -> str:
    """
    Generate a spectrogram image and return as base64-encoded PNG.

    Parameters
    ----------
    signal : np.ndarray
        Input signal.
    fs : int
        Sample rate.
    n_fft : int
        FFT window size.
    hop_length : int
        Hop length between frames.
    title : str
        Plot title.
    cmap : str
        Matplotlib colormap.
    figsize : tuple
        Figure dimensions.

    Returns
    -------
    str
        Base64-encoded PNG image.
    """
    with plt.rc_context(SPECTROGRAM_STYLE):
        fig, ax = plt.subplots(figsize=figsize)

        S = librosa.stft(signal, n_fft=n_fft, hop_length=hop_length)
        S_db = librosa.amplitude_to_db(np.abs(S), ref=np.max)

        img = librosa.display.specshow(
            S_db, sr=fs, hop_length=hop_length,
            x_axis='time', y_axis='hz',
            cmap=cmap, ax=ax
        )

        ax.set_title(title, fontsize=14, fontweight='bold', pad=10)
        ax.set_xlabel('Time (s)', fontsize=11)
        ax.set_ylabel('Frequency (Hz)', fontsize=11)

        cbar = fig.colorbar(img, ax=ax, format='%+2.0f dB')
        cbar.ax.tick_params(labelsize=9)

        plt.tight_layout()

        # Convert to base64
        buffer = io.BytesIO()
        fig.savefig(buffer, format='png', dpi=120, bbox_inches='tight',
                    facecolor=fig.get_facecolor(), edgecolor='none')
        plt.close(fig)
        buffer.seek(0)

        return base64.b64encode(buffer.read()).decode('utf-8')


def generate_comparison_spectrograms(
    original: np.ndarray,
    processed: np.ndarray,
    fs: int,
    n_fft: int = 2048,
    hop_length: int = 512,
) -> Dict[str, str]:
    """
    Generate spectrograms for original, processed, and difference signals.

    Returns
    -------
    dict
        Dictionary with 'original', 'processed', and 'difference' base64 images.
    """
    original_spec = generate_spectrogram(
        original, fs, n_fft, hop_length,
        title="Original Signal Spectrogram", cmap="magma"
    )

    processed_spec = generate_spectrogram(
        processed, fs, n_fft, hop_length,
        title="Processed Signal Spectrogram", cmap="magma"
    )

    # Difference spectrogram
    diff_spec = _generate_difference_spectrogram(
        original, processed, fs, n_fft, hop_length
    )

    return {
        "original": original_spec,
        "processed": processed_spec,
        "difference": diff_spec,
    }


def _generate_difference_spectrogram(
    original: np.ndarray,
    processed: np.ndarray,
    fs: int,
    n_fft: int = 2048,
    hop_length: int = 512,
) -> str:
    """Generate a difference spectrogram showing what the filter removed/added."""
    with plt.rc_context(SPECTROGRAM_STYLE):
        fig, ax = plt.subplots(figsize=(10, 4))

        S_orig = librosa.stft(original, n_fft=n_fft, hop_length=hop_length)
        S_proc = librosa.stft(processed, n_fft=n_fft, hop_length=hop_length)

        # Match lengths
        min_frames = min(S_orig.shape[1], S_proc.shape[1])
        S_orig = S_orig[:, :min_frames]
        S_proc = S_proc[:, :min_frames]

        S_diff_db = librosa.amplitude_to_db(np.abs(S_orig), ref=np.max) - \
                    librosa.amplitude_to_db(np.abs(S_proc), ref=np.max)

        times = librosa.frames_to_time(np.arange(min_frames), sr=fs, hop_length=hop_length)
        freqs = librosa.fft_frequencies(sr=fs, n_fft=n_fft)

        img = ax.pcolormesh(times, freqs, S_diff_db, cmap='coolwarm', shading='gouraud',
                           vmin=-30, vmax=30)

        ax.set_title("Difference Spectrogram (Original − Processed)", fontsize=14, fontweight='bold', pad=10)
        ax.set_xlabel('Time (s)', fontsize=11)
        ax.set_ylabel('Frequency (Hz)', fontsize=11)
        ax.set_ylim(0, fs / 2)

        cbar = fig.colorbar(img, ax=ax, format='%+2.0f dB')
        cbar.ax.tick_params(labelsize=9)

        plt.tight_layout()

        buffer = io.BytesIO()
        fig.savefig(buffer, format='png', dpi=120, bbox_inches='tight',
                    facecolor=fig.get_facecolor(), edgecolor='none')
        plt.close(fig)
        buffer.seek(0)

        return base64.b64encode(buffer.read()).decode('utf-8')


def get_spectrogram_data(
    signal: np.ndarray,
    fs: int,
    n_fft: int = 2048,
    hop_length: int = 512,
) -> Dict:
    """
    Get raw spectrogram data (not image) for interactive frontend rendering.
    """
    S = librosa.stft(signal, n_fft=n_fft, hop_length=hop_length)
    S_db = librosa.amplitude_to_db(np.abs(S), ref=np.max)

    times = librosa.frames_to_time(np.arange(S_db.shape[1]), sr=fs, hop_length=hop_length)
    freqs = librosa.fft_frequencies(sr=fs, n_fft=n_fft)

    return {
        "times": times.tolist(),
        "frequencies": freqs.tolist(),
        "magnitudes_db": S_db.tolist(),
        "n_fft": n_fft,
        "hop_length": hop_length,
    }
