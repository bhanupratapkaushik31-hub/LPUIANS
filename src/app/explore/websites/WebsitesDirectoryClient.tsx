"use client";

import React, { useState, useTransition } from "react";
import { Search, Star, ExternalLink, Code2, BookOpen, Paintbrush, Sparkles, Filter, Briefcase } from "lucide-react";

interface UsefulWebsite {
  id: string;
  name: string;
  logo: string | null;
  category: string;
  description: string;
  useCase: string;
  whoShouldUse: string;
  whenToUse: string;
  priceLabel: string;
  url: string;
}

interface WebsitesDirectoryClientProps {
  initialWebsites: UsefulWebsite[];
  initialBookmarkedIds: string[];
}

export default function WebsitesDirectoryClient({
  initialWebsites,
  initialBookmarkedIds
}: WebsitesDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set(initialBookmarkedIds));
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const categories = [
    { value: "ALL", label: "All Categories" },
    { value: "CODING_PRACTICE", label: "Coding Practice" },
    { value: "LEARNING", label: "Learning & Docs" },
    { value: "DEVELOPER_RESOURCES", label: "Developer Resources" },
    { value: "DESIGN", label: "Design Tools" },
    { value: "AI_RESEARCH", label: "AI & Research" },
    { value: "ACADEMICS", label: "Academics" },
    { value: "INTERNSHIPS_JOBS", label: "Internships & Jobs" }
  ];

  // Client side filtering
  const filtered = initialWebsites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.useCase.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "ALL" || site.category === selectedCategory;
    const matchesBookmarks = !showBookmarksOnly || bookmarkedIds.has(site.id);

    return matchesSearch && matchesCategory && matchesBookmarks;
  });

  async function toggleBookmark(siteId: string) {
    if (loadingId) return;
    setLoadingId(siteId);

    const isBookmarked = bookmarkedIds.has(siteId);
    const newBookmarks = new Set(bookmarkedIds);

    if (isBookmarked) {
      newBookmarks.delete(siteId);
    } else {
      newBookmarks.add(siteId);
    }

    try {
      const response = await fetch("/api/explore/websites/bookmark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ websiteId: siteId, bookmarked: !isBookmarked })
      });

      if (response.ok) {
        setBookmarkedIds(newBookmarks);
      }
    } catch (err) {
      console.error("Failed to toggle website bookmark:", err);
    } finally {
      setLoadingId(null);
    }
  }

  // Get Category icon
  function getCategoryIcon(cat: string) {
    switch (cat) {
      case "CODING_PRACTICE": return <Code2 className="h-4 w-4 text-blue-400" />;
      case "LEARNING": return <BookOpen className="h-4 w-4 text-emerald-400" />;
      case "DESIGN": return <Paintbrush className="h-4 w-4 text-pink-400" />;
      case "DEVELOPER_RESOURCES": return <Code2 className="h-4 w-4 text-violet-400" />;
      case "AI_RESEARCH": return <Sparkles className="h-4 w-4 text-indigo-400" />;
      case "INTERNSHIPS_JOBS": return <Briefcase className="h-4 w-4 text-orange-400" />;
      default: return <BookOpen className="h-4 w-4 text-slate-400" />;
    }
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search websites..."
            className="w-full rounded-xl border border-theme-border bg-theme-surface-elevated px-4 py-2.5 pl-10 text-xs text-theme-fg outline-none focus:border-theme-accent shadow-inner"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-theme-muted" />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <button
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={`flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
              showBookmarksOnly
                ? "border-amber-500 bg-amber-500/10 text-amber-400"
                : "border-theme-border bg-theme-surface-elevated text-theme-muted hover:text-theme-fg"
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${showBookmarksOnly ? "fill-amber-400" : ""}`} />
            Bookmarks ({bookmarkedIds.size})
          </button>
        </div>
      </div>

      {/* Categories Row */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedCategory === cat.value
                ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                : "bg-theme-surface-elevated text-theme-muted hover:text-theme-fg border border-theme-border"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Directory Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((site) => {
            const isBookmarked = bookmarkedIds.has(site.id);
            const isPending = loadingId === site.id;

            return (
              <div key={site.id} className="theme-card-interactive p-6 flex flex-col justify-between group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-theme-accent/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-center gap-4">
                    <span className="flex items-center gap-1.5 rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[9px] font-bold text-theme-muted uppercase tracking-wider">
                      {getCategoryIcon(site.category)}
                      {site.category.replace("_", " ")}
                    </span>
                    <button
                      onClick={() => toggleBookmark(site.id)}
                      disabled={isPending}
                      className={`text-theme-muted hover:text-amber-400 transition cursor-pointer ${
                        isBookmarked ? "text-amber-400" : ""
                      }`}
                      aria-label="Bookmark site"
                    >
                      <Star className={`h-4 w-4 ${isBookmarked ? "fill-amber-400" : ""}`} />
                    </button>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-theme-fg group-hover:text-theme-accent transition">
                    {site.name}
                  </h3>
                  <p className="mt-2 text-xs text-theme-muted line-clamp-3">
                    {site.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-theme-border-subtle pt-3">
                    <p className="text-[10px] text-theme-muted">
                      💡 **Use case**: <span className="font-semibold text-theme-fg">{site.useCase}</span>
                    </p>
                    <p className="text-[10px] text-theme-muted">
                      👤 **Who**: <span className="font-semibold text-theme-fg">{site.whoShouldUse}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between relative z-10">
                  <span className="rounded-md bg-theme-surface border border-theme-border px-2 py-0.5 text-[9px] font-bold text-theme-muted uppercase">
                    {site.priceLabel}
                  </span>
                  
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-bold text-theme-accent hover:underline"
                  >
                    Visit Website
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="theme-card p-12 text-center">
          <span className="text-3xl">🏜️</span>
          <h4 className="text-base font-bold text-theme-fg mt-4">No websites found</h4>
          <p className="text-xs text-theme-muted mt-1">Try expanding your search query or switching category filters.</p>
        </div>
      )}
    </div>
  );
}
