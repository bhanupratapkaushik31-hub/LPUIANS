"use client";

import React, { useState } from "react";
import { Star, CheckCircle, Award, Bookmark } from "lucide-react";

interface ToolGuideClientActionsProps {
  toolId: string;
  initialStatus: string;
  initialBookmarked: boolean;
}

export default function ToolGuideClientActions({
  toolId,
  initialStatus,
  initialBookmarked
}: ToolGuideClientActionsProps) {
  const [status, setStatus] = useState<string>(initialStatus);
  const [bookmarked, setBookmarked] = useState<boolean>(initialBookmarked);
  const [loading, setLoading] = useState<boolean>(false);

  async function updateProgress(newStatus?: string, newBookmarked?: boolean) {
    if (loading) return;
    setLoading(true);

    try {
      const payload: any = { toolId };
      if (newStatus !== undefined) payload.status = newStatus;
      if (newBookmarked !== undefined) payload.bookmarked = newBookmarked;

      const response = await fetch("/api/tools/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        if (newStatus !== undefined) setStatus(newStatus);
        if (newBookmarked !== undefined) setBookmarked(newBookmarked);
      }
    } catch (error) {
      console.error("Failed to update tool progress:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Bookmark button */}
      <button
        onClick={() => updateProgress(undefined, !bookmarked)}
        disabled={loading}
        className={`flex h-10 w-10 items-center justify-center rounded-xl border transition cursor-pointer ${
          bookmarked
            ? "border-amber-500 bg-amber-500/10 text-amber-400"
            : "border-theme-border bg-theme-surface hover:text-theme-fg text-theme-muted"
        }`}
        aria-label="Bookmark this tool"
      >
        <Star className={`h-4 w-4 ${bookmarked ? "fill-amber-400" : ""}`} />
      </button>

      {/* Status selectors */}
      <div className="inline-flex rounded-xl border border-theme-border bg-theme-surface p-1">
        {["NOT_STARTED", "LEARNING", "COMPLETED"].map((st) => {
          const isActive = status === st;
          let label = "Not Started";
          if (st === "LEARNING") label = "Learning";
          if (st === "COMPLETED") label = "Completed";

          return (
            <button
              key={st}
              onClick={() => updateProgress(st, undefined)}
              disabled={loading || isActive}
              className={`rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                isActive
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-sm"
                  : "text-theme-muted hover:text-theme-fg"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
