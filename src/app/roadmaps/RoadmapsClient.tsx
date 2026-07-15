"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Compass, Sparkles, Code, Users, Award, Clock, ArrowRight, ShieldCheck, Layers, ExternalLink } from "lucide-react";

interface RoadmapItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  duration: string;
  totalCount: number;
  progressPercent: number;
}

interface RoadmapsClientProps {
  roadmaps: RoadmapItem[];
}

export default function RoadmapsClient({ roadmaps }: RoadmapsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("ALL");
  const [selectedDuration, setSelectedDuration] = useState<string>("ALL");

  const categories = [
    { value: "ALL", label: "All Sectors" },
    { value: "SOFTWARE_DEVELOPMENT", label: "Software Dev" },
    { value: "AI_DATA", label: "AI & Data Science" },
    { value: "CORE_CS", label: "Core Computer Science" },
    { value: "CLOUD_DEVOPS_SECURITY", label: "Cloud & Security" },
    { value: "EMERGING_TECH", label: "Emerging Tech" },
    { value: "CAREER_PLACEMENT", label: "Career & Placements" }
  ];

  const difficulties = [
    { value: "ALL", label: "All Levels" },
    { value: "Beginner", label: "Beginner" },
    { value: "Intermediate", label: "Intermediate" },
    { value: "Advanced", label: "Advanced" }
  ];

  // Filtering logic
  const filteredRoadmaps = roadmaps.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "ALL" || r.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "ALL" || r.difficulty === selectedDifficulty;
    
    let matchesDuration = true;
    if (selectedDuration !== "ALL") {
      if (selectedDuration === "short") {
        matchesDuration = r.duration.includes("2") || r.duration.includes("3") || r.duration.includes("4");
      } else {
        matchesDuration = r.duration.includes("5") || r.duration.includes("6");
      }
    }

    return matchesSearch && matchesCategory && matchesDifficulty && matchesDuration;
  });

  // Recommended for You (Popular / Beginner paths)
  const popularRoadmaps = roadmaps.filter((r) => 
    r.slug === "full-stack-web-dev" || r.slug === "dsa" || r.slug === "ai-ml-engineer"
  );

  return (
    <div className="space-y-10">
      
      {/* Search & Filters Controls */}
      <div className="theme-card p-6 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pathways..."
              className="w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 pl-10 text-xs text-theme-fg outline-none focus:border-theme-accent"
            />
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-theme-muted" />
          </div>

          <div className="flex flex-wrap gap-3 items-center w-full md:w-auto justify-end">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
            >
              {difficulties.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            
            <select
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
            >
              <option value="ALL">All Durations</option>
              <option value="short">Short (2-4 Months)</option>
              <option value="long">Long (5-6 Months)</option>
            </select>
          </div>
        </div>

        {/* Categories Tab Row */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-t border-theme-border-subtle pt-4">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat.value
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "bg-theme-surface border border-theme-border text-theme-muted hover:text-theme-fg"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended / Popular Section */}
      {searchQuery.length === 0 && selectedCategory === "ALL" && (
        <section className="space-y-4">
          <h2 className="text-sm font-black uppercase tracking-wider text-theme-accent flex items-center gap-1.5">
            <Sparkles className="h-4 w-4" /> Recommended for You
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {popularRoadmaps.map((r) => (
              <RoadmapCard key={r.id} roadmap={r} />
            ))}
          </div>
        </section>
      )}

      {/* Primary Grid List */}
      <section className="space-y-6">
        <div className="flex justify-between items-center border-b border-theme-border pb-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-theme-fg flex items-center gap-2">
            <Layers className="h-4 w-4 text-theme-accent" />
            Curated pathways ({filteredRoadmaps.length})
          </h2>
        </div>

        {filteredRoadmaps.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2">
            {filteredRoadmaps.map((r) => (
              <RoadmapCard key={r.id} roadmap={r} />
            ))}
          </div>
        ) : (
          <div className="theme-card p-12 text-center text-xs text-theme-muted">
            No roadmaps match the selected filter constraints. Try expanding criteria.
          </div>
        )}
      </section>

      {/* ── HIGH-VALUE INTEGRATED COMPLEMENTARY RESOURCE: ROADMAP.SH ── */}
      <section className="theme-card p-6 md:p-8 space-y-4 border-emerald-500/20 bg-emerald-500/[0.01]">
        <div className="flex justify-between items-start gap-4">
          <div>
            <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
              Complementary Resource
            </span>
            <h3 className="mt-3 text-lg font-bold text-theme-fg flex items-center gap-2">
              roadmap.sh <span className="text-xs font-normal text-theme-muted">| Developer Roadmaps</span>
            </h3>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed max-w-3xl">
              Use **roadmap.sh** for high-level visual maps of modern tech stacks. While roadmap.sh offers community reference diagrams, **LPUIANS** complements it by providing:
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-[10px] text-theme-muted font-semibold">
              <li className="flex items-center gap-1.5"><span className="text-theme-accent">✓</span> Personalized progress checklist logs</li>
              <li className="flex items-center gap-1.5"><span className="text-theme-accent">✓</span> Direct academic study syllabus integration</li>
              <li className="flex items-center gap-1.5"><span className="text-theme-accent">✓</span> Curated local learning notes and resources</li>
              <li className="flex items-center gap-1.5"><span className="text-theme-accent">✓</span> Self-guided project feature plans</li>
            </ul>
          </div>
          
          <a
            href="https://roadmap.sh"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-theme-fg hover:text-theme-accent transition shrink-0"
          >
            Visit roadmap.sh <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

    </div>
  );
}

interface RoadmapCardProps {
  roadmap: RoadmapItem;
}

function RoadmapCard({ roadmap }: RoadmapCardProps) {
  return (
    <div className="theme-card-interactive p-6 md:p-8 flex flex-col justify-between group">
      <div>
        <div className="flex justify-between items-start gap-4">
          <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[8px] font-bold text-theme-accent uppercase tracking-wider">
            {roadmap.difficulty}
          </span>
          <div className="flex items-center gap-3 text-[9px] text-theme-muted font-bold">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {roadmap.duration}</span>
            <span>{roadmap.totalCount} Milestones</span>
          </div>
        </div>
        <h3 className="mt-4 text-base font-bold text-theme-fg group-hover:text-theme-accent transition">
          {roadmap.title}
        </h3>
        <p className="mt-2 text-xs text-theme-muted leading-relaxed line-clamp-3">
          {roadmap.description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-theme-border-subtle">
        {/* Progress Bar */}
        <div className="flex justify-between items-center text-[9px] text-theme-muted mb-2 font-semibold">
          <span>PROGRESS</span>
          <span className="font-bold text-theme-accent">{roadmap.progressPercent}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-theme-surface border border-theme-border">
          <div
            className="h-full bg-gradient-to-r from-theme-accent to-emerald-400 transition-all duration-500"
            style={{ width: `${roadmap.progressPercent}%` }}
          />
        </div>

        <div className="mt-5 flex justify-end">
          <Link
            href={`/roadmaps/${roadmap.slug}`}
            className="text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
          >
            Start Learning Path <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
