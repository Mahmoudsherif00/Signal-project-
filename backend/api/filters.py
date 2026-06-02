"""
Filters API Router
===================
REST API endpoints for filter discovery, querying, and application.
"""

import time
from typing import Optional

import numpy as np
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from filters.loader import get_registry, reload_registry

router = APIRouter(prefix="/api/filters", tags=["filters"])


class ApplyFilterRequest(BaseModel):
    audio_id: str
    parameters: dict = {}


class FrequencyResponseRequest(BaseModel):
    sample_rate: int = 44100
    parameters: dict = {}


@router.get("")
async def list_filters(category: Optional[str] = Query(None, description="Filter by category")):
    """List all dynamically discovered filters."""
    registry = get_registry()
    filters = registry.get_filter_list()

    if category:
        filters = [f for f in filters if f["info"].get("category", "").lower() == category.lower()]

    return {
        "filters": filters,
        "total": len(filters),
        "categories": list(set(
            f["info"].get("category", "Uncategorized")
            for f in registry.get_filter_list()
        ))
    }


@router.get("/categories")
async def list_categories():
    """List all filter categories."""
    registry = get_registry()
    categories = {}
    for f in registry.get_filter_list():
        cat = f["info"].get("category", "Uncategorized")
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(f["module_name"])

    return {"categories": categories}


@router.get("/{filter_name}")
async def get_filter(filter_name: str):
    """Get detailed information about a specific filter."""
    registry = get_registry()
    filt = registry.get_filter(filter_name)

    if filt is None:
        raise HTTPException(status_code=404, detail=f"Filter '{filter_name}' not found")

    return filt.to_dict()


@router.post("/{filter_name}/apply")
async def apply_filter(filter_name: str, request: ApplyFilterRequest):
    """Apply a filter to a loaded audio file."""
    from services.audio_engine import get_audio, get_waveform_data, save_processed_audio
    from services.fft_engine import compute_fft_comparison
    from services.spectrogram_engine import generate_comparison_spectrograms
    from services.statistics_engine import compute_comparison_stats

    registry = get_registry()
    filt = registry.get_filter(filter_name)
    if filt is None:
        raise HTTPException(status_code=404, detail=f"Filter '{filter_name}' not found")

    audio_data = get_audio(request.audio_id)
    if audio_data is None:
        raise HTTPException(status_code=404, detail=f"Audio '{request.audio_id}' not found")

    # Apply filter
    try:
        start_time = time.perf_counter()
        processed = filt.apply(audio_data.signal, audio_data.sample_rate, **request.parameters)
        processing_time = time.perf_counter() - start_time
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Filter processing error: {str(e)}")

    # Store processed result
    audio_data.processed_signal = processed
    audio_data.applied_filter = filter_name
    audio_data.filter_params = request.parameters
    audio_data.processing_time = processing_time

    # Save processed file
    output_path = save_processed_audio(audio_data)

    # Compute analysis data
    waveform_original = get_waveform_data(audio_data.signal)
    waveform_processed = get_waveform_data(processed)
    fft_comparison = compute_fft_comparison(audio_data.signal, processed, audio_data.sample_rate)
    stats = compute_comparison_stats(audio_data.signal, processed, audio_data.sample_rate)
    spectrograms = generate_comparison_spectrograms(
        audio_data.signal, processed, audio_data.sample_rate
    )

    return {
        "audio_id": audio_data.audio_id,
        "filter": filter_name,
        "parameters": request.parameters,
        "processing_time": round(processing_time, 6),
        "output_path": output_path,
        "waveform": {
            "original": waveform_original,
            "processed": waveform_processed,
        },
        "fft": fft_comparison,
        "spectrograms": spectrograms,
        "stats": stats,
    }


@router.post("/{filter_name}/frequency-response")
async def get_frequency_response(filter_name: str, request: FrequencyResponseRequest):
    """Get the frequency response of a filter with given parameters."""
    registry = get_registry()
    filt = registry.get_filter(filter_name)

    if filt is None:
        raise HTTPException(status_code=404, detail=f"Filter '{filter_name}' not found")

    response = filt.get_frequency_response(request.sample_rate, **request.parameters)
    if response is None:
        raise HTTPException(
            status_code=400,
            detail=f"Filter '{filter_name}' does not support frequency response visualization"
        )

    frequencies, magnitude_db, phase_deg = response
    return {
        "filter": filter_name,
        "sample_rate": request.sample_rate,
        "parameters": request.parameters,
        "frequencies": frequencies,
        "magnitude_db": magnitude_db,
        "phase_degrees": phase_deg,
    }


@router.post("/reload")
async def reload_filters():
    """Force reload all filters from disk."""
    registry = reload_registry()
    return {
        "message": "Filters reloaded successfully",
        "filters": registry.get_filter_list(),
        "total": registry.count,
        "errors": registry.get_load_errors(),
    }


@router.get("/debug/info")
async def debug_info():
    """Developer debug endpoint with detailed filter loading info."""
    registry = get_registry()
    return {
        "total_loaded": registry.count,
        "filters": registry.get_filter_list(),
        "errors": registry.get_load_errors(),
        "filters_directory": registry._filters_dir,
    }
