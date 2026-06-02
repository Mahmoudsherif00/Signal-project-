"""
Audio Processing Engine
========================
Handles audio file loading, saving, and format conversion using librosa and soundfile.
"""

import io
import uuid
from pathlib import Path
from typing import Optional, Tuple

import librosa
import numpy as np
import soundfile as sf

# Storage directories
UPLOADS_DIR = Path(__file__).parent.parent / "uploads"
OUTPUTS_DIR = Path(__file__).parent.parent / "outputs"
UPLOADS_DIR.mkdir(exist_ok=True)
OUTPUTS_DIR.mkdir(exist_ok=True)

# In-memory storage for session data
_audio_store: dict = {}


class AudioData:
    """Container for loaded audio data and metadata."""

    def __init__(self, audio_id: str, signal: np.ndarray, sample_rate: int,
                 filename: str, file_path: str, duration: float, channels: int):
        self.audio_id = audio_id
        self.signal = signal
        self.sample_rate = sample_rate
        self.filename = filename
        self.file_path = file_path
        self.duration = duration
        self.channels = channels
        self.processed_signal: Optional[np.ndarray] = None
        self.applied_filter: Optional[str] = None
        self.filter_params: Optional[dict] = None
        self.processing_time: float = 0.0

    def to_dict(self):
        return {
            "audio_id": self.audio_id,
            "filename": self.filename,
            "sample_rate": self.sample_rate,
            "duration": round(self.duration, 3),
            "channels": self.channels,
            "num_samples": len(self.signal),
            "has_processed": self.processed_signal is not None,
            "applied_filter": self.applied_filter,
            "filter_params": self.filter_params,
            "processing_time": round(self.processing_time, 6) if self.processing_time else None,
        }


def load_audio(file_bytes: bytes, filename: str, target_sr: Optional[int] = None) -> AudioData:
    """
    Load an audio file from bytes and store it.

    Parameters
    ----------
    file_bytes : bytes
        Raw file bytes.
    filename : str
        Original filename.
    target_sr : int, optional
        Target sample rate for resampling. None = keep original.

    Returns
    -------
    AudioData
        Loaded audio data container.
    """
    audio_id = str(uuid.uuid4())[:8]

    # Save uploaded file
    file_path = UPLOADS_DIR / f"{audio_id}_{filename}"
    with open(file_path, "wb") as f:
        f.write(file_bytes)

    # Load with librosa (mono, float32)
    signal, sr = librosa.load(str(file_path), sr=target_sr, mono=True)
    duration = librosa.get_duration(y=signal, sr=sr)

    audio_data = AudioData(
        audio_id=audio_id,
        signal=signal,
        sample_rate=sr,
        filename=filename,
        file_path=str(file_path),
        duration=duration,
        channels=1  # mono after librosa.load
    )

    _audio_store[audio_id] = audio_data
    return audio_data


def get_audio(audio_id: str) -> Optional[AudioData]:
    """Retrieve audio data by ID."""
    return _audio_store.get(audio_id)


def save_processed_audio(audio_data: AudioData, format: str = "wav") -> str:
    """
    Save the processed signal to a file.

    Returns
    -------
    str
        Path to the saved file.
    """
    if audio_data.processed_signal is None:
        raise ValueError("No processed signal to save")

    output_filename = f"{audio_data.audio_id}_processed.{format}"
    output_path = OUTPUTS_DIR / output_filename

    sf.write(str(output_path), audio_data.processed_signal, audio_data.sample_rate)
    return str(output_path)


def get_waveform_data(signal: np.ndarray, max_points: int = 4000) -> list:
    """
    Downsample signal for waveform visualization.
    Returns a list of amplitude values suitable for charting.
    """
    if len(signal) <= max_points:
        return signal.tolist()

    # Downsample by taking max of each chunk (preserves peaks)
    chunk_size = len(signal) // max_points
    downsampled = []
    for i in range(0, len(signal) - chunk_size, chunk_size):
        chunk = signal[i:i + chunk_size]
        downsampled.append(float(np.max(np.abs(chunk)) * np.sign(chunk[np.argmax(np.abs(chunk))])))

    return downsampled


def signal_to_wav_bytes(signal: np.ndarray, sample_rate: int) -> bytes:
    """Convert a numpy signal array to WAV bytes for streaming."""
    buffer = io.BytesIO()
    sf.write(buffer, signal, sample_rate, format='WAV', subtype='FLOAT')
    buffer.seek(0)
    return buffer.read()


def list_audio_sessions() -> list:
    """List all active audio sessions."""
    return [ad.to_dict() for ad in _audio_store.values()]


def delete_audio(audio_id: str) -> bool:
    """Delete an audio session and its files."""
    ad = _audio_store.pop(audio_id, None)
    if ad:
        try:
            Path(ad.file_path).unlink(missing_ok=True)
        except Exception:
            pass
        return True
    return False
