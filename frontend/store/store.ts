/**
 * Application Store (Zustand)
 * ===========================
 * Global state management for Signal & Audio Filter Studio.
 */

import { create } from "zustand";
import type {
  FilterData,
  AudioInfo,
  ProcessingResult,
  SignalStats,
} from "@/services/api";

interface AppState {
  // Filters
  filters: FilterData[];
  selectedFilter: FilterData | null;
  filterParams: Record<string, number>;
  categories: string[];

  // Audio
  audioInfo: AudioInfo | null;
  isUploading: boolean;
  uploadProgress: number;

  // Processing
  isProcessing: boolean;
  processingResult: ProcessingResult | null;

  // UI
  activeTab: string;
  showDevPanel: boolean;

  // Actions
  setFilters: (filters: FilterData[], categories: string[]) => void;
  selectFilter: (filter: FilterData | null) => void;
  setFilterParam: (name: string, value: number) => void;
  resetFilterParams: (filter: FilterData) => void;
  setAudioInfo: (info: AudioInfo | null) => void;
  setUploading: (uploading: boolean, progress?: number) => void;
  setProcessing: (processing: boolean) => void;
  setProcessingResult: (result: ProcessingResult | null) => void;
  setActiveTab: (tab: string) => void;
  toggleDevPanel: () => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  filters: [],
  selectedFilter: null,
  filterParams: {},
  categories: [],
  audioInfo: null,
  isUploading: false,
  uploadProgress: 0,
  isProcessing: false,
  processingResult: null,
  activeTab: "waveform",
  showDevPanel: false,

  // Actions
  setFilters: (filters, categories) => set({ filters, categories }),

  selectFilter: (filter) => {
    if (filter) {
      const params: Record<string, number> = {};
      filter.info.parameters.forEach((p) => {
        params[p.name] = p.default;
      });
      set({ selectedFilter: filter, filterParams: params });
    } else {
      set({ selectedFilter: null, filterParams: {} });
    }
  },

  setFilterParam: (name, value) =>
    set((state) => ({
      filterParams: { ...state.filterParams, [name]: value },
    })),

  resetFilterParams: (filter) => {
    const params: Record<string, number> = {};
    filter.info.parameters.forEach((p) => {
      params[p.name] = p.default;
    });
    set({ filterParams: params });
  },

  setAudioInfo: (info) => set({ audioInfo: info, processingResult: null }),

  setUploading: (uploading, progress = 0) =>
    set({ isUploading: uploading, uploadProgress: progress }),

  setProcessing: (processing) => set({ isProcessing: processing }),

  setProcessingResult: (result) => set({ processingResult: result, isProcessing: false }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  toggleDevPanel: () => set((state) => ({ showDevPanel: !state.showDevPanel })),

  reset: () =>
    set({
      audioInfo: null,
      processingResult: null,
      selectedFilter: null,
      filterParams: {},
      isProcessing: false,
      isUploading: false,
      uploadProgress: 0,
    }),
}));
