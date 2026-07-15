"use client";

import React, { useState } from "react";
import { CheckSquare, Square, ChevronDown, ChevronUp, Link as LinkIcon, Compass, Star, Play, CheckCircle } from "lucide-react";

interface RoadmapItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  details: string | null;
  resources: string | null;
}

interface RoadmapStage {
  id: string;
  title: string;
  description: string | null;
  items: RoadmapItem[];
}

interface RoadmapViewerClientProps {
  roadmap: {
    id: string;
    slug: string;
    stages: RoadmapStage[];
  };
  initialCompletedIds: string[];
  initialBookmarked: boolean;
}

export default function RoadmapViewerClient({
  roadmap,
  initialCompletedIds,
  initialBookmarked
}: RoadmapViewerClientProps) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set(initialCompletedIds));
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set());
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadingBookmark, setLoadingBookmark] = useState(false);

  // Flatten milestones
  const allItems = roadmap.stages.flatMap((stage) => stage.items);
  const totalCount = allItems.length;
  const completedCount = allItems.filter((item) => completedIds.has(item.id)).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  async function toggleItem(itemId: string) {
    if (loadingId) return;
    setLoadingId(itemId);

    const isCompleted = completedIds.has(itemId);
    const newCompleted = new Set(completedIds);

    if (isCompleted) {
      newCompleted.delete(itemId);
    } else {
      newCompleted.add(itemId);
    }

    try {
      const response = await fetch("/api/roadmaps/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, completed: !isCompleted })
      });

      if (response.ok) {
        setCompletedIds(newCompleted);
      }
    } catch (err) {
      console.error("Failed to toggle roadmap item progress:", err);
    } finally {
      setLoadingId(null);
    }
  }

  async function toggleBookmark() {
    if (loadingBookmark) return;
    setLoadingBookmark(true);

    try {
      const response = await fetch("/api/roadmaps/bookmark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmapId: roadmap.id, bookmarked: !bookmarked })
      });

      if (response.ok) {
        setBookmarked(!bookmarked);
      }
    } catch (err) {
      console.error("Failed to toggle roadmap bookmark:", err);
    } finally {
      setLoadingBookmark(false);
    }
  }

  function toggleStageExpand(stageId: string) {
    const newExpanded = new Set(expandedStages);
    if (newExpanded.has(stageId)) {
      newExpanded.delete(stageId);
    } else {
      newExpanded.add(stageId);
    }
    setExpandedStages(newExpanded);
  }

  function toggleItemExpand(itemId: string) {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  }

  // Find index of the first incomplete milestone to show "Continue Learning"
  const firstIncompleteItem = allItems.find((item) => !completedIds.has(item.id));

  return (
    <div className="mt-8 space-y-6">
      {/* Sticky Progress Bar */}
      <div className="sticky top-[73px] z-20 theme-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-theme-accent/20 bg-theme-surface-elevated/95 backdrop-blur shadow-lg">
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-3">
            <Compass className="h-5 w-5 text-theme-accent" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-theme-fg">Roadmap Progress</p>
              <p className="text-[10px] text-theme-muted">Mark milestones complete as you progress.</p>
            </div>
          </div>
          <button
            onClick={toggleBookmark}
            disabled={loadingBookmark}
            className={`flex h-8 px-3 items-center gap-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition cursor-pointer shrink-0 ${
              bookmarked
                ? "border-amber-500 bg-amber-500/10 text-amber-400"
                : "border-theme-border bg-theme-surface hover:text-theme-fg text-theme-muted"
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${bookmarked ? "fill-amber-400" : ""}`} />
            {bookmarked ? "Saved" : "Save"}
          </button>
        </div>

        <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
          {firstIncompleteItem && (
            <button
              onClick={() => {
                // Find and expand the item
                toggleItemExpand(firstIncompleteItem.id);
                // Scroll to the item
                document.getElementById(firstIncompleteItem.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className="rounded-xl bg-theme-accent px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Play className="h-3 w-3 fill-current" />
              Continue Learning
            </button>
          )}

          <div className="w-full sm:w-48 space-y-1 shrink-0">
            <div className="flex justify-between items-center text-[9px] text-theme-muted font-bold">
              <span>{completedCount} / {totalCount} MILESTONES</span>
              <span className="text-theme-accent">{progressPercent}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-theme-surface border border-theme-border">
              <div
                className="h-full bg-gradient-to-r from-theme-accent to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stages List */}
      <div className="space-y-6">
        {roadmap.stages.map((stage, sIdx) => {
          const isStageExpanded = !expandedStages.has(stage.id); // default expanded
          
          return (
            <div key={stage.id} className="theme-card p-6 space-y-4">
              <button
                onClick={() => toggleStageExpand(stage.id)}
                className="w-full flex items-center justify-between border-b border-theme-border pb-3 text-left cursor-pointer"
              >
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-theme-muted shrink-0 w-8">0{sIdx}</span>
                  <div>
                    <h2 className="text-sm font-black text-theme-fg uppercase tracking-wider">{stage.title}</h2>
                    {stage.description && <p className="text-[10px] text-theme-muted mt-0.5">{stage.description}</p>}
                  </div>
                </div>
                {isStageExpanded ? <ChevronUp className="h-4 w-4 text-theme-muted" /> : <ChevronDown className="h-4 w-4 text-theme-muted" />}
              </button>

              {/* Milestones in this stage */}
              {isStageExpanded && (
                <div className="space-y-3 pt-2 pl-0 sm:pl-4">
                  {stage.items.map((item) => {
                    const isCompleted = completedIds.has(item.id);
                    const isExpanded = expandedItems.has(item.id);
                    const isPending = loadingId === item.id;

                    return (
                      <div
                        key={item.id}
                        id={item.id}
                        className={`rounded-xl border p-4 transition flex gap-3 items-start relative ${
                          isCompleted
                            ? "bg-theme-surface/40 border-theme-border-subtle opacity-70"
                            : "bg-theme-surface border-theme-border hover:border-theme-accent/30"
                        }`}
                      >
                        {/* Checkbox button */}
                        <button
                          onClick={() => toggleItem(item.id)}
                          disabled={isPending}
                          className="mt-0.5 text-theme-muted hover:text-theme-accent transition shrink-0 cursor-pointer"
                          aria-label="Toggle milestone completion"
                        >
                          {isCompleted ? (
                            <CheckCircle className="h-5 w-5 text-theme-accent fill-theme-accent/10" />
                          ) : (
                            <Square className="h-5 w-5 text-theme-muted border-theme-border" />
                          )}
                        </button>

                        {/* Content */}
                        <div className="flex-1 space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-theme-surface border border-theme-border px-2 py-0.5 text-[8px] font-bold text-theme-muted uppercase tracking-wider">
                              {item.type}
                            </span>
                            <h4
                              onClick={() => toggleItemExpand(item.id)}
                              className={`text-xs font-bold text-theme-fg hover:text-theme-accent transition cursor-pointer select-none ${
                                isCompleted ? "line-through text-theme-muted font-normal" : ""
                              }`}
                            >
                              {item.title}
                            </h4>
                          </div>

                          {item.description && (
                            <p className="text-[11px] text-theme-muted leading-relaxed line-clamp-2">
                              {item.description}
                            </p>
                          )}

                          {/* Expanded Section */}
                          {isExpanded && (
                            <div className="pt-3 mt-3 border-t border-theme-border-subtle space-y-3 animate-fade-in-up">
                              {item.details && (
                                <div>
                                  <p className="text-[9px] uppercase font-bold text-theme-accent">Topic Focus</p>
                                  <p className="text-[11px] text-theme-muted mt-1 leading-relaxed whitespace-pre-wrap">
                                    {item.details}
                                  </p>
                                </div>
                              )}

                              {item.resources && (
                                <div>
                                  <p className="text-[9px] uppercase font-bold text-theme-accent flex items-center gap-1">
                                    <LinkIcon className="h-3 w-3" /> Learning Resources
                                  </p>
                                  <div className="text-[11px] text-theme-muted mt-1 leading-relaxed whitespace-pre-wrap markdown-links">
                                    {item.resources}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Toggle Expand Arrow */}
                        {(item.details || item.resources) && (
                          <button
                            onClick={() => toggleItemExpand(item.id)}
                            className="text-theme-muted hover:text-theme-fg transition cursor-pointer self-start"
                            aria-label="Toggle details view"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Outcome Section */}
      <div className="theme-card p-6 md:p-8 space-y-3 border-emerald-500/20 bg-emerald-500/[0.02]">
        <h3 className="text-sm font-black uppercase tracking-wider text-emerald-400">Final Learning Outcome</h3>
        <p className="text-xs text-theme-muted leading-relaxed">
          Upon completing this roadmap, you will have built a deep foundational and specialized understanding, developed multiple deployable portfolio milestones, and compiled structured study profiles. This maps directly to standard industry evaluation guidelines and placements benchmarks.
        </p>
      </div>
    </div>
  );
}
