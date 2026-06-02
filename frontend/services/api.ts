/**
 * API Service Client
 * ==================
 * Typed functions for all backend API endpoints.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ---- Types ----

export interface FilterParameter {
  name: string;
  label: string;
  type: string;
  default: number;
  min: number;
  max: number;
  step: number;
  description: string;
}

export interface FilterInfo {
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  parameters: FilterParameter[];
  visualization: {
    show_frequency_response: boolean;
    show_phase_response: boolean;
    show_impulse_response: boolean;
  };
}

export interface FilterData {
  module_name: string;
  file_path: string;
  info: FilterInfo;
  metrics: {
    call_count: number;
    total_exec_time: number;
    last_exec_time: number;
    load_time: number;
  };
}

export interface AudioInfo {
  audio_id: string;
  filename: string;
  sample_rate: number;
  duration: number;
  channels: number;
  num_samples: number;
  has_processed: boolean;
  applied_filter: string | null;
  filter_params: Record<string, number> | null;
  processing_time: number | null;
}

export interface FFTData {
  frequencies: number[];
  magnitude: number[];
  power_db: number[];
  phase: number[];
  num_points: number;
  frequency_resolution: number;
  max_frequency: number;
}

export interface SignalStats {
  rms: number;
  mean: number;
  variance: number;
  std_dev: number;
  peak: number;
  minimum: number;
  maximum: number;
  energy: number;
  power: number;
  dynamic_range_db: number;
  zero_crossing_rate: number;
  zero_crossings: number;
  crest_factor: number;
  num_samples: number;
  sample_rate: number;
  duration_seconds: number;
}

export interface ProcessingResult {
  audio_id: string;
  filter: string;
  parameters: Record<string, number>;
  processing_time: number;
  output_path: string;
  waveform: {
    original: number[];
    processed: number[];
  };
  fft: {
    original: FFTData;
    processed: FFTData;
    difference: {
      frequencies: number[];
      magnitude_diff: number[];
    };
  };
  spectrograms: {
    original: string;
    processed: string;
    difference: string;
  };
  stats: {
    original: SignalStats;
    processed: SignalStats;
    comparison: {
      snr_db: number;
      correlation: number;
      rms_change_db: number;
      energy_ratio: number;
      peak_reduction_db: number;
    };
  };
}

export interface FrequencyResponse {
  filter: string;
  sample_rate: number;
  parameters: Record<string, number>;
  frequencies: number[];
  magnitude_db: number[];
  phase_degrees: number[];
}

// ---- API Functions ----

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `API error: ${res.status}`);
  }

  return res.json();
}

// ---- Filters API ----

export async function getFilters(category?: string) {
  const params = category ? `?category=${encodeURIComponent(category)}` : "";
  return fetchAPI<{ filters: FilterData[]; total: number; categories: string[] }>(
    `/api/filters${params}`
  );
}

export async function getFilter(name: string) {
  return fetchAPI<FilterData>(`/api/filters/${name}`);
}

export async function applyFilter(
  filterName: string,
  audioId: string,
  parameters: Record<string, number> = {}
) {
  return fetchAPI<ProcessingResult>(`/api/filters/${filterName}/apply`, {
    method: "POST",
    body: JSON.stringify({ audio_id: audioId, parameters }),
  });
}

export async function getFrequencyResponse(
  filterName: string,
  sampleRate: number = 44100,
  parameters: Record<string, number> = {}
) {
  return fetchAPI<FrequencyResponse>(`/api/filters/${filterName}/frequency-response`, {
    method: "POST",
    body: JSON.stringify({ sample_rate: sampleRate, parameters }),
  });
}

export async function reloadFilters() {
  return fetchAPI<{ message: string; filters: FilterData[]; total: number }>(
    "/api/filters/reload",
    { method: "POST" }
  );
}

export async function getDebugInfo() {
  return fetchAPI<{
    total_loaded: number;
    filters: FilterData[];
    errors: Array<{ module: string; file: string; error: string; traceback: string }>;
    filters_directory: string;
  }>("/api/filters/debug/info");
}

// ---- Audio API ----

export async function uploadAudio(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/audio/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `Upload error: ${res.status}`);
  }

  return res.json() as Promise<{ message: string; audio: AudioInfo }>;
}

export async function getAudioInfo(audioId: string) {
  return fetchAPI<AudioInfo>(`/api/audio/${audioId}`);
}

export async function getWaveform(audioId: string, type: string = "original") {
  return fetchAPI<{
    audio_id: string;
    type: string;
    waveform: number[];
    sample_rate: number;
    num_samples: number;
  }>(`/api/audio/${audioId}/waveform?type=${type}`);
}

export async function getFFT(audioId: string, type: string = "original") {
  return fetchAPI<{
    audio_id: string;
    type: string;
    fft: FFTData;
    dominant_frequencies: Array<{ frequency: number; magnitude: number }>;
  }>(`/api/audio/${audioId}/fft?type=${type}`);
}

export async function getSpectrogram(audioId: string, type: string = "original") {
  return fetchAPI<{
    audio_id: string;
    type: string;
    spectrogram: string;
  }>(`/api/audio/${audioId}/spectrogram?type=${type}`);
}

export async function getStats(audioId: string, type: string = "original") {
  return fetchAPI<{
    audio_id: string;
    type: string;
    stats: SignalStats;
  }>(`/api/audio/${audioId}/stats?type=${type}`);
}

export function getAudioStreamUrl(audioId: string, type: string = "original") {
  return `${API_BASE}/api/audio/${audioId}/stream?type=${type}`;
}

export function getAudioDownloadUrl(audioId: string, type: string = "processed") {
  return `${API_BASE}/api/audio/${audioId}/download?type=${type}`;
}

export async function deleteAudio(audioId: string) {
  return fetchAPI<{ message: string; audio_id: string }>(`/api/audio/${audioId}`, {
    method: "DELETE",
  });
}
