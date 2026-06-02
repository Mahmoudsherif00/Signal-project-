"""
Dynamic Filter Loader
======================
Automatically discovers and loads filter modules from the filters directory.
Each filter module must expose:
  - FILTER_INFO: dict with metadata (name, description, category, parameters)
  - process(signal, fs, **kwargs) -> np.ndarray: the filter function

Usage:
    from filters.loader import FilterRegistry
    registry = FilterRegistry()
    filters = registry.get_all_filters()
    result = registry.apply_filter("high_filter", signal, fs, cutoff=1000)
"""

import importlib
import importlib.util
import os
import time
import traceback
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np

# Files to skip during discovery
EXCLUDED_FILES = {"__init__.py", "loader.py"}


class FilterModule:
    """Represents a loaded filter module with its metadata and process function."""

    def __init__(self, module_name: str, file_path: str, info: dict, process_fn, freq_response_fn=None):
        self.module_name = module_name
        self.file_path = file_path
        self.info = info
        self.process_fn = process_fn
        self.freq_response_fn = freq_response_fn
        self.load_time = time.time()
        self.call_count = 0
        self.total_exec_time = 0.0
        self.last_exec_time = 0.0

    def apply(self, signal: np.ndarray, fs: int, **kwargs) -> np.ndarray:
        """Apply the filter and track execution metrics."""
        start = time.perf_counter()
        result = self.process_fn(signal, fs, **kwargs)
        elapsed = time.perf_counter() - start
        self.call_count += 1
        self.last_exec_time = elapsed
        self.total_exec_time += elapsed
        return result

    def get_frequency_response(self, fs: int, **kwargs):
        """Get frequency response if the filter supports it."""
        if self.freq_response_fn:
            return self.freq_response_fn(fs, **kwargs)
        return None

    def to_dict(self) -> dict:
        """Serialize filter info for API responses."""
        return {
            "module_name": self.module_name,
            "file_path": self.file_path,
            "info": self.info,
            "metrics": {
                "call_count": self.call_count,
                "total_exec_time": round(self.total_exec_time, 6),
                "last_exec_time": round(self.last_exec_time, 6),
                "load_time": self.load_time,
            }
        }


class FilterRegistry:
    """
    Central registry for all dynamically loaded filters.
    Discovers filter modules on initialization and provides methods to query and apply them.
    """

    def __init__(self, filters_dir: Optional[str] = None):
        self._filters: Dict[str, FilterModule] = {}
        self._load_errors: List[dict] = []
        self._filters_dir = filters_dir or str(Path(__file__).parent)
        self._discover_filters()

    def _discover_filters(self):
        """Scan the filters directory and load all valid filter modules."""
        filters_path = Path(self._filters_dir)

        if not filters_path.exists():
            raise FileNotFoundError(f"Filters directory not found: {filters_path}")

        for file_path in sorted(filters_path.glob("*.py")):
            if file_path.name in EXCLUDED_FILES:
                continue

            module_name = file_path.stem
            try:
                self._load_filter_module(module_name, str(file_path))
            except Exception as e:
                error_info = {
                    "module": module_name,
                    "file": str(file_path),
                    "error": str(e),
                    "traceback": traceback.format_exc()
                }
                self._load_errors.append(error_info)
                print(f"[FilterLoader] Warning: Failed to load {module_name}: {e}")

        print(f"[FilterLoader] Loaded {len(self._filters)} filters: {list(self._filters.keys())}")
        if self._load_errors:
            print(f"[FilterLoader] {len(self._load_errors)} errors during loading")

    def _load_filter_module(self, module_name: str, file_path: str):
        """Import a single filter module and register it."""
        spec = importlib.util.spec_from_file_location(f"filters.{module_name}", file_path)
        if spec is None or spec.loader is None:
            raise ImportError(f"Cannot create module spec for {file_path}")

        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)

        # Validate required attributes
        if not hasattr(module, "FILTER_INFO"):
            raise AttributeError(f"Module {module_name} missing FILTER_INFO dict")
        if not hasattr(module, "process"):
            raise AttributeError(f"Module {module_name} missing process() function")
        if not callable(module.process):
            raise TypeError(f"Module {module_name}.process is not callable")

        info = module.FILTER_INFO
        if not isinstance(info, dict):
            raise TypeError(f"Module {module_name}.FILTER_INFO must be a dict")

        # Optional: frequency response function
        freq_response_fn = getattr(module, "get_frequency_response", None)

        filter_mod = FilterModule(
            module_name=module_name,
            file_path=file_path,
            info=info,
            process_fn=module.process,
            freq_response_fn=freq_response_fn
        )

        self._filters[module_name] = filter_mod

    def reload(self):
        """Re-scan and reload all filters."""
        self._filters.clear()
        self._load_errors.clear()
        self._discover_filters()

    def get_all_filters(self) -> Dict[str, FilterModule]:
        """Return all loaded filters."""
        return self._filters

    def get_filter(self, name: str) -> Optional[FilterModule]:
        """Get a specific filter by module name."""
        return self._filters.get(name)

    def apply_filter(self, name: str, signal: np.ndarray, fs: int, **kwargs) -> np.ndarray:
        """Apply a named filter to a signal."""
        filt = self._filters.get(name)
        if filt is None:
            raise KeyError(f"Filter '{name}' not found. Available: {list(self._filters.keys())}")
        return filt.apply(signal, fs, **kwargs)

    def get_filter_list(self) -> List[dict]:
        """Get serialized list of all filters for API responses."""
        return [f.to_dict() for f in self._filters.values()]

    def get_load_errors(self) -> List[dict]:
        """Get any errors that occurred during filter loading."""
        return self._load_errors

    @property
    def count(self) -> int:
        return len(self._filters)


# Global singleton instance
_registry: Optional[FilterRegistry] = None


def get_registry() -> FilterRegistry:
    """Get or create the global filter registry."""
    global _registry
    if _registry is None:
        _registry = FilterRegistry()
    return _registry


def reload_registry() -> FilterRegistry:
    """Force reload of all filters."""
    global _registry
    _registry = FilterRegistry()
    return _registry
