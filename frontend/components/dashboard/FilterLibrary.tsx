"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getFilters } from "@/services/api";
import { useAppStore } from "@/store/store";
import type { FilterData } from "@/services/api";

export default function FilterLibrary() {
  const { filters, categories, setFilters, selectFilter, selectedFilter, audioInfo } = useAppStore();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getFilters();
        setFilters(data.filters, data.categories);
      } catch (err) {
        console.error("Failed to load filters:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [setFilters]);

  const filteredList = filters.filter((f) => {
    const matchSearch =
      f.info.name.toLowerCase().includes(search.toLowerCase()) ||
      f.info.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      activeCategory === "All" || f.info.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const allCategories = ["All", ...categories];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        Filter Library
        <span className="text-xs text-slate-500 font-normal ml-1">({filters.length} loaded)</span>
      </h3>

      {/* Search */}
      <div className="relative mb-4">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search filters..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-control pl-10"
        />
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {allCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
              activeCategory === cat
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                : "bg-slate-800/50 text-slate-500 border border-transparent hover:text-slate-300"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filter Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 glass-card animate-shimmer rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          <AnimatePresence>
            {filteredList.map((filter, i) => (
              <FilterCard
                key={filter.module_name}
                filter={filter}
                isSelected={selectedFilter?.module_name === filter.module_name}
                onSelect={() => selectFilter(filter)}
                disabled={!audioInfo}
                index={i}
              />
            ))}
          </AnimatePresence>

          {filteredList.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">No filters found</p>
          )}
        </div>
      )}
    </motion.div>
  );
}

function FilterCard({
  filter,
  isSelected,
  onSelect,
  disabled,
  index,
}: {
  filter: FilterData;
  isSelected: boolean;
  onSelect: () => void;
  disabled: boolean;
  index: number;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={onSelect}
      className={`glass-card p-4 cursor-pointer transition-all duration-300 ${
        isSelected
          ? "border-cyan-500/50 bg-cyan-500/5 shadow-[0_0_20px_rgba(6,182,212,0.1)]"
          : "hover:border-slate-600"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <div className="flex items-start gap-3">
        {/* Color indicator */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: `${filter.info.color}15`, color: filter.info.color }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-semibold text-white truncate">{filter.info.name}</h4>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{
                background: `${filter.info.color}15`,
                color: filter.info.color,
              }}
            >
              {filter.info.category}
            </span>
          </div>
          <p className="text-xs text-slate-500 line-clamp-2">{filter.info.description}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[10px] text-slate-600">
              {filter.info.parameters.length} params
            </span>
            {filter.metrics.call_count > 0 && (
              <span className="text-[10px] text-slate-600">
                {filter.metrics.call_count} uses
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
