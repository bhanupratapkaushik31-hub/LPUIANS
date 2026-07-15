"use client";

import React, { useState } from "react";
import { Search, Star, Play, CheckCircle, Code, Layers, Clock, AlertCircle } from "lucide-react";

interface ProjectIdea {
  id: string;
  title: string;
  problemStatement: string;
  learningGoals: string;
  requiredSkills: string;
  technologies: string;
  suggestedFeatures: string;
  difficulty: string;
  timeRequired: string;
  domain: string;
}

interface ProjectsDirectoryClientProps {
  initialProjects: ProjectIdea[];
  initialProgressMap: Record<string, string>;
}

export default function ProjectsDirectoryClient({
  initialProjects,
  initialProgressMap
}: ProjectsDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("ALL");
  const [progressMap, setProgressMap] = useState<Record<string, string>>(initialProgressMap);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter projects
  const filtered = initialProjects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.problemStatement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.technologies.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDifficulty = selectedDifficulty === "ALL" || p.difficulty.toUpperCase() === selectedDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  async function updateStatus(projectId: string, nextStatus: string) {
    if (loadingId) return;
    setLoadingId(projectId);

    // If clicking active state, toggle it off / delete progress
    const isCurrent = progressMap[projectId] === nextStatus;
    const finalStatus = isCurrent ? "REMOVE" : nextStatus;

    try {
      const response = await fetch("/api/explore/projects/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, status: finalStatus })
      });

      if (response.ok) {
        setProgressMap((prev) => {
          const updated = { ...prev };
          if (finalStatus === "REMOVE") {
            delete updated[projectId];
          } else {
            updated[projectId] = finalStatus;
          }
          return updated;
        });
      }
    } catch (err) {
      console.error("Failed to update project status:", err);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Filters Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search project technologies or titles..."
            className="w-full rounded-xl border border-theme-border bg-theme-surface-elevated px-4 py-2.5 pl-10 text-xs text-theme-fg outline-none focus:border-theme-accent shadow-inner"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-theme-muted" />
        </div>

        {/* Difficulty Selectors */}
        <div className="flex gap-1.5 overflow-x-auto self-end sm:self-auto">
          {["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED"].map((dif) => (
            <button
              key={dif}
              onClick={() => setSelectedDifficulty(dif)}
              className={`rounded-xl px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                selectedDifficulty === dif
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "bg-theme-surface-elevated text-theme-muted hover:text-theme-fg border border-theme-border"
              }`}
            >
              {dif}
            </button>
          ))}
        </div>
      </div>

      {/* Projects List */}
      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((project) => {
            const status = progressMap[project.id];
            const isExpanded = expandedId === project.id;
            const isBookmarked = status === "BOOKMARKED";
            const isStarted = status === "STARTED";
            const isCompleted = status === "COMPLETED";

            return (
              <div
                key={project.id}
                className={`theme-card p-6 md:p-8 transition-all duration-300 relative overflow-hidden ${
                  isExpanded ? "ring-1 ring-theme-accent/25" : ""
                }`}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-theme-accent/3 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between relative z-10">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[9px] font-bold text-theme-accent uppercase tracking-wider">
                        {project.difficulty}
                      </span>
                      <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[9px] font-bold text-theme-muted uppercase tracking-wider flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {project.timeRequired}
                      </span>
                      <span className="text-[9px] font-bold text-theme-muted">{project.domain}</span>
                    </div>
                    <h3 className="text-xl font-bold text-theme-fg">{project.title}</h3>
                    <p className="text-xs text-theme-muted leading-relaxed line-clamp-2 max-w-2xl">
                      {project.problemStatement}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                    {/* Bookmark Toggle */}
                    <button
                      onClick={() => updateStatus(project.id, "BOOKMARKED")}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
                        isBookmarked
                          ? "border-amber-500 bg-amber-500/10 text-amber-400"
                          : "border-theme-border bg-theme-surface hover:text-theme-fg text-theme-muted"
                      }`}
                      title="Bookmark Project"
                    >
                      <Star className={`h-4 w-4 ${isBookmarked ? "fill-amber-400" : ""}`} />
                    </button>

                    {/* Start Project Toggle */}
                    <button
                      onClick={() => updateStatus(project.id, "STARTED")}
                      className={`flex items-center gap-1.5 h-9 rounded-xl border px-3 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                        isStarted
                          ? "border-blue-500 bg-blue-500/10 text-blue-400"
                          : "border-theme-border bg-theme-surface hover:text-theme-fg text-theme-muted"
                      }`}
                    >
                      <Play className="h-3 w-3" />
                      In Progress
                    </button>

                    {/* Complete Project Toggle */}
                    <button
                      onClick={() => updateStatus(project.id, "COMPLETED")}
                      className={`flex items-center gap-1.5 h-9 rounded-xl border px-3 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                        isCompleted
                          ? "border-green-500 bg-green-500/10 text-green-400"
                          : "border-theme-border bg-theme-surface hover:text-theme-fg text-theme-muted"
                      }`}
                    >
                      <CheckCircle className="h-3 w-3" />
                      Completed
                    </button>
                  </div>
                </div>

                {/* Expand / Details link */}
                <div className="mt-4 pt-3 border-t border-theme-border-subtle flex justify-between items-center relative z-10">
                  <span className="text-[10px] text-theme-muted flex items-center gap-1">
                    <Code className="h-3.5 w-3.5 text-theme-accent" />
                    Tech stack: <span className="font-semibold text-theme-fg">{project.technologies}</span>
                  </span>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : project.id)}
                    className="text-xs font-bold text-theme-accent hover:underline cursor-pointer"
                  >
                    {isExpanded ? "Collapse Guide" : "View Project Guide ↓"}
                  </button>
                </div>

                {/* Expanded Details section */}
                {isExpanded && (
                  <div className="mt-6 border-t border-theme-border pt-6 space-y-6 relative z-10 animate-fade-in-up">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-theme-accent">Learning Milestones</h4>
                        <p className="mt-2 text-xs text-theme-muted leading-relaxed whitespace-pre-wrap">
                          {project.learningGoals}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-theme-accent">Suggested Features</h4>
                        <p className="mt-2 text-xs text-theme-muted leading-relaxed whitespace-pre-wrap">
                          {project.suggestedFeatures}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-theme-surface border border-theme-border p-4 flex gap-3.5 items-start">
                      <AlertCircle className="h-5 w-5 text-theme-accent shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold">Self-Guided Practice Policy</p>
                        <p className="text-[10px] text-theme-muted leading-relaxed">
                          We do not provide exact copy-paste templates to copy this project. Set up your repository, read documentation, search Stack Overflow when blocked, and build it step-by-step to maximize your coding logic!
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="theme-card p-12 text-center">
          <span className="text-3xl">🏜️</span>
          <h4 className="text-base font-bold text-theme-fg mt-4">No projects found</h4>
          <p className="text-xs text-theme-muted mt-1">Try refining search parameters or changing difficulty tiers.</p>
        </div>
      )}
    </div>
  );
}
