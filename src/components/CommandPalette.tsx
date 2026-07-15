"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Terminal, Loader2, ArrowRight, CornerDownLeft, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface SearchResult {
  title: string;
  type: string;
  href: string;
  external?: boolean;
}

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const router = useRouter();
  const modalRef = useRef<HTMLDivElement | null>(null);

  // Toggle palette with Ctrl + K and custom trigger event
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        if (window.location.pathname === "/dashboard") {
          return; // Let the inline dashboard search handle it
        }
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    function handleCustomEvent() {
      if (window.location.pathname === "/dashboard") {
        return; // Ignore navbar click trigger event on dashboard page
      }
      setIsOpen((prev) => !prev);
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("toggle-command-palette", handleCustomEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("toggle-command-palette", handleCustomEvent);
    };
  }, []);

  // Debounced search query fetcher
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
          setSelectedIndex(0);
        }
      } catch (err) {
        console.error("Failed to query search API:", err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Navigate selection
  function handleSelectIndex(index: number) {
    const item = results[index];
    if (!item) return;

    setIsOpen(false);
    setQuery("");

    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.href);
    }
  }

  function handleListKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleSelectIndex(selectedIndex);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
        onClick={() => setIsOpen(false)}
      />

      {/* Box */}
      <div 
        ref={modalRef}
        onKeyDown={handleListKeyDown}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl animate-fade-in-up focus:outline-none"
        tabIndex={-1}
      >
        {/* Search Input block */}
        <div className="relative flex items-center border-b border-white/10 px-4 py-3">
          <Search className="h-4.5 w-4.5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search semesters, guides, roadmaps... (Press Esc to close)"
            className="w-full bg-transparent px-3 text-xs text-white placeholder-slate-400 outline-none"
            autoFocus
          />
          {isLoading ? (
            <Loader2 className="h-4 w-4 text-theme-accent animate-spin shrink-0" />
          ) : (
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-[300px] overflow-y-auto p-2 space-y-1">
          {results.length > 0 ? (
            results.map((item, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <div
                  key={idx}
                  onClick={() => handleSelectIndex(idx)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-medium cursor-pointer transition select-none ${
                    isSelected
                      ? "bg-theme-accent text-[#070b0a]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider shrink-0 ${
                      isSelected 
                        ? "bg-[#070b0a]/10 border border-[#070b0a]/10 text-[#070b0a]" 
                        : "bg-white/5 border border-white/10 text-slate-400"
                    }`}>
                      {item.type}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-bold flex items-center gap-1">
                      Select <CornerDownLeft className="h-3 w-3" />
                    </span>
                  )}
                </div>
              );
            })
          ) : query.trim().length >= 2 ? (
            <div className="p-4 text-center text-xs text-slate-400">
              No results match "{query}".
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <Terminal className="h-5 w-5 text-theme-accent" />
              <span>Type keywords to search LPUIANS student catalog.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
