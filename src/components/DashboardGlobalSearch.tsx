"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, X, Loader2, BookOpen, Layers, 
  Wrench, Globe, Target, ChevronRight, HelpCircle 
} from "lucide-react";

interface SearchResult {
  title: string;
  type: string;
  href: string;
  external?: boolean;
}

export default function DashboardGlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  // Auto scroll highlighted result into view
  useEffect(() => {
    if (selectedIndex >= 0 && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }
  }, [selectedIndex]);

  // Debounced API search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const controller = new AbortController();
    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal
        });
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
          setShowDropdown(true);
          setSelectedIndex(-1);
        } else {
          setError(true);
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setError(true);
        }
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(delayDebounce);
      controller.abort();
    };
  }, [query]);

  // Focus triggers: Ctrl+K / Cmd+K and custom Navbar event
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    function handleNavbarFocus() {
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("focus-dashboard-search", handleNavbarFocus);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("focus-dashboard-search", handleNavbarFocus);
    };
  }, []);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Result selection interaction
  const handleSelectResult = (result: SearchResult) => {
    setShowDropdown(false);
    if (result.external) {
      window.open(result.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(result.href);
    }
  };

  // Keyboard navigation inside dropdown
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelectResult(results[selectedIndex]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setShowDropdown(false);
      inputRef.current?.blur();
    }
  };

  // Icon mapper by result types
  const getResultIcon = (type: string) => {
    switch (type) {
      case "Subject":
        return <BookOpen className="h-4 w-4 text-emerald-400 shrink-0" />;
      case "Roadmap":
        return <Layers className="h-4 w-4 text-blue-400 shrink-0" />;
      case "Tool Guide":
        return <Wrench className="h-4 w-4 text-orange-400 shrink-0" />;
      case "Useful Website":
        return <Globe className="h-4 w-4 text-purple-400 shrink-0" />;
      case "Project Idea":
        return <Target className="h-4 w-4 text-pink-400 shrink-0" />;
      default:
        return <HelpCircle className="h-4 w-4 text-slate-400 shrink-0" />;
    }
  };

  // Prepare grouped items with flatIndex values
  const itemsWithFlatIndex = results.map((item, idx) => ({ ...item, flatIndex: idx }));
  const groupedResults = itemsWithFlatIndex.reduce((acc: any, item: any) => {
    if (!acc[item.type]) {
      acc[item.type] = [];
    }
    acc[item.type].push(item);
    return acc;
  }, {});

  return (
    <div className="relative w-full max-w-xl z-30" ref={containerRef}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
          placeholder="Search subjects, topics, or roadmaps... (Press Ctrl + K)"
          className="search-input w-full rounded-xl px-4 py-3 pl-11 pr-10 text-xs outline-none focus:ring-0 transition shadow-sm"
        />
        <Search className="absolute left-4 top-3.5 h-4 w-4 text-[var(--input-placeholder)]" />
        
        {/* Loading Spinner / Clear query triggers */}
        <div className="absolute right-3.5 top-3 flex items-center gap-1">
          {loading && <Loader2 className="h-4 w-4 animate-spin text-[var(--muted-foreground)]" />}
          {query && (
            <button
              onClick={() => {
                setQuery("");
                setResults([]);
                setShowDropdown(false);
                inputRef.current?.focus();
              }}
              className="p-0.5 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--dropdown-item-hover)] transition cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Suggestion Dropdown Panel */}
      {showDropdown && (
        <div 
          className="search-dropdown absolute w-full mt-2 rounded-2xl shadow-xl p-4 overflow-y-auto space-y-4 animate-fade-in-up z-[100]"
          style={{ maxHeight: "min(420px, 60vh)", overscrollBehavior: "contain" }}
        >
          {results.length > 0 ? (
            Object.keys(groupedResults).map((groupName) => (
              <div key={groupName} className="space-y-1.5">
                <h4 className="text-[9px] uppercase font-black tracking-wider text-[var(--muted-foreground)] pl-1">
                  {groupName}s
                </h4>
                <div className="space-y-1">
                  {groupedResults[groupName].map((item: any) => {
                    const isSelected = item.flatIndex === selectedIndex;
                    return (
                      <button
                        key={item.href + item.flatIndex}
                        ref={isSelected ? activeItemRef : null}
                        onClick={() => handleSelectResult(item)}
                        className={`w-full flex items-center justify-between gap-3 text-left text-xs rounded-xl px-3 py-2.5 transition duration-150 cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 [data-theme='dark']_&:text-emerald-400"
                            : "text-[var(--muted)] hover:bg-[var(--dropdown-item-hover)] hover:text-[var(--foreground)] border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {getResultIcon(item.type)}
                          <span className="truncate font-medium">{item.title}</span>
                        </div>
                        <ChevronRight className={`h-3.5 w-3.5 transition shrink-0 ${
                          isSelected ? "text-emerald-400 translate-x-0.5" : "text-slate-500"
                        }`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="py-4 text-center text-xs text-[var(--muted-foreground)]">
              No matching records found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
