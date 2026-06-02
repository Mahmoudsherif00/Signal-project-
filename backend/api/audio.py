"""
Audio API Router
=================
REST API endpoints for audio file upload, download, and analysis.
"""

import os
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

from services.audio_engine import (
    delete_audio,
    get_audio,
    get_waveform_data,
    list_audio_sessions,
    load_audio,
    signal_to_wav_bytes,
)
from services.fft_engine import compute_fft, find_dominant_frequencies
from services.spectrogram_engine import generate_spectrogram
from services.statistics_engine import compute_statistics

router = APIRouter(prefix="/api/audio", tags=["audio"])

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".flac", ".ogg"}
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100 MB


@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    """Upload an audio file for processing."""
    # Validate extension
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Read file
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 100MB)")

    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        audio_data = load_audio(contents, file.filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load audio: {str(e)}")

    return {
        "message": "Audio uploaded successfully",
        "audio": audio_data.to_dict(),
    }


@router.get("/sessions")
async def list_sessions():
    """List all active audio processing sessions."""
    return {"sessions": list_audio_sessions()}


@router.get("/{audio_id}")
async def get_audio_info(audio_id: str):
    """Get information about a loaded audio file."""
    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")
    return audio_data.to_dict()


@router.get("/{audio_id}/waveform")
async def get_waveform(audio_id: str, type: str = "original", max_points: int = 4000):
    """Get waveform data for visualization."""
    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")

    if type == "processed" and audio_data.processed_signal is not None:
        signal = audio_data.processed_signal
    else:
        signal = audio_data.signal

    waveform = get_waveform_data(signal, max_points=max_points)
    return {
        "audio_id": audio_id,
        "type": type,
        "waveform": waveform,
        "sample_rate": audio_data.sample_rate,
        "num_samples": len(signal),
    }


@router.get("/{audio_id}/fft")
async def get_fft_analysis(audio_id: str, type: str = "original"):
    """Get FFT analysis data."""
    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")

    if type == "processed" and audio_data.processed_signal is not None:
        signal = audio_data.processed_signal
    else:
        signal = audio_data.signal

    fft_data = compute_fft(signal, audio_data.sample_rate)
    dominant = find_dominant_frequencies(signal, audio_data.sample_rate)

    return {
        "audio_id": audio_id,
        "type": type,
        "fft": fft_data,
        "dominant_frequencies": dominant,
    }


@router.get("/{audio_id}/spectrogram")
async def get_spectrogram(audio_id: str, type: str = "original"):
    """Get spectrogram image as base64."""
    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")

    if type == "processed" and audio_data.processed_signal is not None:
        signal = audio_data.processed_signal
        title = "Processed Signal Spectrogram"
    else:
        signal = audio_data.signal
        title = "Original Signal Spectrogram"

    spectrogram_b64 = generate_spectrogram(signal, audio_data.sample_rate, title=title)

    return {
        "audio_id": audio_id,
        "type": type,
        "spectrogram": spectrogram_b64,
    }


@router.get("/{audio_id}/stats")
async def get_stats(audio_id: str, type: str = "original"):
    """Get signal statistics."""
    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")

    if type == "processed" and audio_data.processed_signal is not None:
        signal = audio_data.processed_signal
    else:
        signal = audio_data.signal

    stats = compute_statistics(signal, audio_data.sample_rate)
    return {
        "audio_id": audio_id,
        "type": type,
        "stats": stats,
    }


@router.get("/{audio_id}/download")
async def download_audio(audio_id: str, type: str = "processed"):
    """Download original or processed audio as WAV."""
    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")

    if type == "processed":
        if audio_data.processed_signal is None:
            raise HTTPException(status_code=400, detail="No processed audio available")

        from services.audio_engine import save_processed_audio
        output_path = save_processed_audio(audio_data, format="wav")
        filename = f"processed_{audio_data.filename}"
    else:
        output_path = audio_data.file_path
        filename = audio_data.filename

    if not os.path.exists(output_path):
        raise HTTPException(status_code=404, detail="Audio file not found on disk")

    return FileResponse(
        output_path,
        media_type="audio/wav",
        filename=filename,
    )


@router.get("/{audio_id}/stream")
async def stream_audio(audio_id: str, type: str = "original"):
    """Stream audio as WAV bytes."""
    from fastapi.responses import Response

    audio_data = get_audio(audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail="Audio not found")

    if type == "processed" and audio_data.processed_signal is not None:
        signal = audio_data.processed_signal
    else:
        signal = audio_data.signal

    wav_bytes = signal_to_wav_bytes(signal, audio_data.sample_rate)
    return Response(content=wav_bytes, media_type="audio/wav")


@router.delete("/{audio_id}")
async def remove_audio(audio_id: str):
    """Delete an audio session."""
    success = delete_audio(audio_id)
    if not success:
        raise HTTPException(status_code=404, detail="Audio not found")
    return {"message": "Audio deleted", "audio_id": audio_id}
