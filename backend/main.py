"""
Signal & Audio Filter Studio — Backend
========================================
FastAPI application entry point.

Provides REST API for:
- Dynamic filter discovery and application
- Audio file upload and processing
- FFT, spectrogram, and statistical analysis
- Audio streaming and download
"""

import os
import sys
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Ensure backend dir is on path
sys.path.insert(0, str(Path(__file__).parent))

from api.filters import router as filters_router
from api.audio import router as audio_router
from filters.loader import get_registry

# Create upload/output directories
UPLOADS_DIR = Path(__file__).parent / "uploads"
OUTPUTS_DIR = Path(__file__).parent / "outputs"
UPLOADS_DIR.mkdir(exist_ok=True)
OUTPUTS_DIR.mkdir(exist_ok=True)

# Initialize FastAPI app
app = FastAPI(
    title="Signal & Audio Filter Studio",
    description="Professional Digital Signal Processing Platform — REST API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for serving processed audio
app.mount("/outputs", StaticFiles(directory=str(OUTPUTS_DIR)), name="outputs")

# Include API routers
app.include_router(filters_router)
app.include_router(audio_router)


@app.on_event("startup")
async def startup_event():
    """Initialize filter registry on startup."""
    registry = get_registry()
    print(f"\n{'='*60}")
    print(f"  Signal & Audio Filter Studio — Backend")
    print(f"  Loaded {registry.count} filters dynamically")
    print(f"  Filters: {list(registry.get_all_filters().keys())}")
    print(f"{'='*60}\n")


@app.get("/")
async def root():
    """API root endpoint."""
    registry = get_registry()
    return {
        "name": "Signal & Audio Filter Studio",
        "version": "1.0.0",
        "status": "running",
        "filters_loaded": registry.count,
        "api_docs": "/api/docs",
        "endpoints": {
            "filters": "/api/filters",
            "audio": "/api/audio",
        }
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    registry = get_registry()
    return {
        "status": "healthy",
        "filters_loaded": registry.count,
        "errors": len(registry.get_load_errors()),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=[str(Path(__file__).parent)],
    )
