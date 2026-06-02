# 🎛️ Signal & Audio Filter Studio

A professional Digital Signal Processing (DSP) web application for audio and signal processing. Upload audio files, apply digital filters, visualize signal transformations, compare before/after results, and explore filter implementations.

---

## 🏗️ Architecture

```
┌─────────────────────────────────┐     ┌──────────────────────────────────┐
│        Frontend (Next.js)       │     │       Backend (FastAPI)           │
│                                 │     │                                  │
│  Landing Page                   │     │  REST API Layer                  │
│  Dashboard                      │◄───►│    /api/filters/*                │
│  Filter Explorer                │     │    /api/audio/*                  │
│  Developer Panel                │     │                                  │
│                                 │     │  Services                        │
│  Components:                    │     │    Audio Engine (librosa)         │
│    Upload Zone                  │     │    FFT Engine (numpy)             │
│    Filter Library               │     │    Spectrogram Engine (librosa)   │
│    Parameter Panel (dynamic)    │     │    Statistics Engine              │
│    Audio Comparison             │     │                                  │
│    Signal Visualizations        │     │  Dynamic Filter Loader           │
│    Stats Panel                  │     │    ├── high_filter.py             │
│                                 │     │    ├── low_filter.py              │
│  Tech: React, TypeScript,      │     │    ├── band_filter.py             │
│  Tailwind, Framer Motion,      │     │    ├── kalman_filter.py           │
│  Recharts, Zustand              │     │    ├── median_filter.py           │
│                                 │     │    └── (auto-discovered)          │
└─────────────────────────────────┘     └──────────────────────────────────┘
         Port 3000                                Port 8000
```

---

## ✨ Features

| Feature | Description |
|---|---|
| **Audio Processing** | Upload WAV, MP3, FLAC, OGG — apply filters and download processed audio |
| **FFT Analysis** | Compute and visualize Fast Fourier Transform with amplitude/power spectra |
| **Spectrograms** | Time-frequency spectrograms: original, processed, and difference views |
| **Dynamic Filter System** | Drop a `.py` file in `backend/filters/` — it appears everywhere automatically |
| **Statistics Dashboard** | RMS, mean, variance, peak, energy, power, dynamic range, SNR |
| **Audio Comparison** | Side-by-side original vs processed playback with waveform visualization |
| **Filter Explorer** | Browse all filters with parameters, frequency response, and module info |
| **Developer Panel** | Debug filter loading, view execution metrics, reload filters live |
| **Jupyter Notebook** | Complete DSP lab with per-filter demos and batch testing |

---

## 🔌 Filters

| Filter | Category | Description |
|---|---|---|
| High Pass | Frequency Filters | Removes low-frequency components (Butterworth) |
| Low Pass | Frequency Filters | Removes high-frequency components (Butterworth) |
| Band Pass | Frequency Filters | Passes frequencies within a range (Butterworth) |
| Kalman | Adaptive Filters | Optimal signal denoising via predict-update cycle |
| Median | Non-Linear Filters | Impulse noise removal (clicks, pops, spikes) |

### Adding New Filters

Create a Python file in `backend/filters/`:

```python
# backend/filters/notch_filter.py

FILTER_INFO = {
    "name": "Notch Filter",
    "description": "Removes a specific frequency",
    "category": "Frequency Filters",
    "icon": "x-circle",
    "color": "#ef4444",
    "parameters": [
        {
            "name": "frequency",
            "label": "Notch Frequency (Hz)",
            "type": "number",
            "default": 60,
            "min": 20,
            "max": 20000,
            "step": 1,
            "description": "Frequency to remove"
        }
    ],
    "visualization": {
        "show_frequency_response": True,
        "show_phase_response": True,
        "show_impulse_response": False
    }
}

def process(signal, fs, frequency=60):
    # Your filter implementation
    return filtered_signal
```

**That's it.** Restart the backend and the filter appears in the Dashboard, Filter Explorer, Notebook, and API — no code changes needed.

---

## 🚀 Installation

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **npm** or **pnpm**
- **Git**

### Quick Start (One Command)

**Windows:**
```bash
git clone <repo-url>
cd "Signal project"
setup.bat
```

**Linux / macOS:**
```bash
git clone <repo-url>
cd "Signal project"
chmod +x setup.sh && ./setup.sh
```

### Manual Setup

#### 1. Clone & Environment Files

```bash
git clone <repo-url>
cd "Signal project"

# Copy environment templates
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

> ⚠️ **Never commit `.env`, `.env.local`, or any file with real credentials.** Only `.env.example` and `.env.local.example` should be in the repository.

#### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

The backend starts at **http://localhost:8000**. API docs at **http://localhost:8000/api/docs**.

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend starts at **http://localhost:3000**.

### Environment Variables

| File | Purpose | Committed? |
|---|---|---|
| `.env.example` | Root env template | ✅ Yes |
| `backend/.env.example` | Backend env template (ports, storage, CORS) | ✅ Yes |
| `frontend/.env.local.example` | Frontend env template (API URL) | ✅ Yes |
| `.env` | Active root config | ❌ No |
| `backend/.env` | Active backend config | ❌ No |
| `frontend/.env.local` | Active frontend config | ❌ No |

---

## 📡 API Documentation

### Filters

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/filters` | List all discovered filters |
| `GET` | `/api/filters/{name}` | Get filter details |
| `POST` | `/api/filters/{name}/apply` | Apply filter to audio |
| `POST` | `/api/filters/{name}/frequency-response` | Get frequency response |
| `POST` | `/api/filters/reload` | Reload all filters from disk |
| `GET` | `/api/filters/debug/info` | Debug info (developer) |

### Audio

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/audio/upload` | Upload audio file |
| `GET` | `/api/audio/{id}` | Get audio info |
| `GET` | `/api/audio/{id}/waveform` | Get waveform data |
| `GET` | `/api/audio/{id}/fft` | Get FFT analysis |
| `GET` | `/api/audio/{id}/spectrogram` | Get spectrogram (base64) |
| `GET` | `/api/audio/{id}/stats` | Get signal statistics |
| `GET` | `/api/audio/{id}/stream` | Stream audio (WAV) |
| `GET` | `/api/audio/{id}/download` | Download processed audio |

### Example: Apply Filter

```bash
curl -X POST http://localhost:8000/api/filters/high_filter/apply \
  -H "Content-Type: application/json" \
  -d '{"audio_id": "abc123", "parameters": {"cutoff": 1000, "order": 5}}'
```

---

## 🔬 Dynamic Filter Loader

The `FilterRegistry` in `backend/filters/loader.py`:

1. Scans `backend/filters/` for `*.py` files
2. Skips `__init__.py` and `loader.py`
3. Imports each module dynamically via `importlib`
4. Reads `FILTER_INFO` dict and `process()` function
5. Registers them in a global registry
6. Exposes through REST API endpoints

```python
from filters.loader import get_registry

registry = get_registry()
filters = registry.get_all_filters()          # All filters
result = registry.apply_filter("high_filter", signal, fs, cutoff=1000)
```

---

## 📓 Notebook Usage

```bash
cd notebooks
jupyter notebook DSP_Filter_Lab.ipynb
```

The notebook includes:
- Automatic filter discovery listing
- Synthetic test signal generation
- Per-filter demos (signal + FFT + spectrogram)
- Comparison dashboard (all filters side by side)
- Batch testing with performance report

---

## 📁 Project Structure

```
Signal project/
├── backend/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── audio.py           # Audio REST endpoints
│   │   └── filters.py         # Filter REST endpoints
│   ├── filters/
│   │   ├── __init__.py
│   │   ├── loader.py          # Dynamic filter discovery
│   │   ├── high_filter.py
│   │   ├── low_filter.py
│   │   ├── band_filter.py
│   │   ├── kalman_filter.py
│   │   └── median_filter.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── audio_engine.py    # Audio I/O (librosa)
│   │   ├── fft_engine.py      # FFT computation
│   │   ├── spectrogram_engine.py
│   │   └── statistics_engine.py
│   ├── uploads/               # (git-ignored)
│   ├── outputs/               # (git-ignored)
│   ├── venv/                  # (git-ignored)
│   ├── .env.example           # Backend env template
│   ├── main.py                # FastAPI entry point
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── globals.css        # Design system
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/page.tsx # Main workspace
│   │   ├── explorer/page.tsx  # Filter explorer
│   │   └── developer/page.tsx # Developer panel
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── WaveBackground.tsx
│   │   ├── FeatureCard.tsx
│   │   ├── VisualizationPreview.tsx
│   │   └── dashboard/
│   │       ├── UploadZone.tsx
│   │       ├── FilterLibrary.tsx
│   │       ├── ParameterPanel.tsx
│   │       ├── AudioComparison.tsx
│   │       ├── SignalVisualizations.tsx
│   │       └── StatsPanel.tsx
│   ├── services/api.ts        # API client
│   ├── store/store.ts         # Zustand state
│   ├── .env.local.example     # Frontend env template
│   └── package.json
├── notebooks/
│   └── DSP_Filter_Lab.ipynb
├── .env.example               # Root env template
├── .gitignore
├── setup.bat                  # Windows setup script
├── setup.sh                   # Linux/Mac setup script
└── README.md
```

---

## 🛠️ Troubleshooting

| Issue | Solution |
|---|---|
| Backend won't start | Ensure `libsndfile` is installed (`apt install libsndfile1` on Linux) |
| "Filter not found" | Check the filter file has both `FILTER_INFO` dict and `process()` function |
| Frontend can't reach API | Verify `NEXT_PUBLIC_API_URL` in `.env` matches the backend URL |
| Audio upload fails | Check file format (WAV/MP3/FLAC/OGG) and size (< 100MB) |
| Spectrogram generation slow | Normal for long audio — FFT is computed on the full signal |
| New filter not appearing | Restart backend or call `POST /api/filters/reload` |

---

## 📄 License

MIT License — Built for Signal Processing Engineers.
