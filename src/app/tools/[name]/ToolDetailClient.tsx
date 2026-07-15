"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, ShieldCheck, Play, Pause, RotateCcw, CheckCircle, ExternalLink, Bookmark, Star } from "lucide-react";
import StudentNavbar from "@/components/StudentNavbar";
import { getToolBrandLogo } from "@/components/ToolBrandLogos";
import ToolGuideClientActions from "./ToolGuideClientActions";

interface ToolDetailClientProps {
  tool: {
    id: string;
    name: string;
    category: string;
    description: string;
    whyUse: string;
    whenToStart: string;
    beginnerSetup: string;
    stepByStep: string;
    shortcuts: string | null;
    bestPractices: string | null;
    mistakes: string | null;
    websiteUrl: string | null;
    docsUrl: string | null;
    tutorials: string | null;
    relatedTools: string | null;
    difficulty: string;
    learningTime: string;
  };
  initialStatus: string;
  initialBookmarked: boolean;
}

export default function ToolDetailClient({ tool, initialStatus, initialBookmarked }: ToolDetailClientProps) {
  // Tabs for OS setup
  const [osTab, setOsTab] = useState<"windows" | "mac" | "linux">("windows");
  
  // Checklist localstorage state
  const [checklist, setChecklist] = useState({
    verifyInst: false,
    runCommand: false,
    configDefault: false,
    commitBuild: false,
    connectRepo: false
  });

  // Timer states
  const [timerActive, setTimerActive] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0); // in seconds
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load checklist state from localstorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`tool-checklist-${tool.id}`);
      if (stored) {
        setChecklist(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Localstorage checklist read error:", err);
    }
  }, [tool.id]);

  function toggleChecklist(key: keyof typeof checklist) {
    const next = { ...checklist, [key]: !checklist[key] };
    setChecklist(next);
    try {
      localStorage.setItem(`tool-checklist-${tool.id}`, JSON.stringify(next));
    } catch (err) {
      console.error("Localstorage checklist write error:", err);
    }
  }

  // Timer logic
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen text-theme-fg bg-slate-950">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-4xl space-y-8">
          
          {/* Back Navigation */}
          <Link
            href="/tools"
            className="text-xs font-bold uppercase tracking-wider text-theme-accent transition hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tools & Tech Guides
          </Link>

          {/* Header Card */}
          <div className="theme-card p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-theme-accent/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-center gap-5 relative z-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-theme-surface border border-theme-border font-black text-2xl text-theme-accent shrink-0">
                {getToolBrandLogo(tool.name, "h-9 w-9")}
              </div>
              <div>
                <span className="rounded-full bg-theme-surface border border-theme-border px-3 py-1 text-[9px] font-bold text-theme-accent uppercase tracking-wider">
                  {tool.category} Tool
                </span>
                <h1 className="mt-2 text-3xl font-black text-theme-fg">{tool.name}</h1>
                <div className="mt-3 flex items-center gap-4 text-xs text-theme-muted font-semibold">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-theme-accent" /> {tool.learningTime}</span>
                  <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-theme-accent" /> {tool.difficulty} Difficulty</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 shrink-0">
              <ToolGuideClientActions
                toolId={tool.id}
                initialStatus={initialStatus}
                initialBookmarked={initialBookmarked}
              />
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Main Content (2/3 col) */}
            <div className="md:col-span-2 space-y-8">
              
              {/* Core Info */}
              <section className="theme-card p-6 md:p-8 space-y-4">
                <h2 className="text-xl font-bold uppercase tracking-wider text-theme-fg border-b border-theme-border pb-3">What is this Tool?</h2>
                <p className="text-xs text-theme-muted leading-relaxed whitespace-pre-wrap">{tool.description}</p>
                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div className="rounded-xl bg-theme-surface border border-theme-border p-4">
                    <p className="text-[9px] uppercase font-bold text-theme-accent">Why Learn This?</p>
                    <p className="text-xs text-theme-fg mt-1.5 leading-relaxed">{tool.whyUse}</p>
                  </div>
                  <div className="rounded-xl bg-theme-surface border border-theme-border p-4">
                    <p className="text-[9px] uppercase font-bold text-theme-accent">Academic Integration</p>
                    <p className="text-xs text-theme-fg mt-1.5 leading-relaxed">{tool.whenToStart}</p>
                  </div>
                </div>
              </section>

              {/* OS Tabbed Setup Guides */}
              <section className="theme-card p-6 md:p-8 space-y-5">
                <div className="flex justify-between items-center border-b border-theme-border pb-3">
                  <h2 className="text-xl font-bold uppercase tracking-wider text-theme-fg">OS Installation Guides</h2>
                  <div className="flex gap-1.5 bg-theme-surface p-1 rounded-lg border border-theme-border">
                    {["windows", "mac", "linux"].map((os) => (
                      <button
                        key={os}
                        onClick={() => setOsTab(os as any)}
                        className={`rounded px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider transition cursor-pointer ${
                          osTab === os
                            ? "bg-theme-accent text-[#070b0a]"
                            : "text-theme-muted hover:text-theme-fg"
                        }`}
                      >
                        {os}
                      </button>
                    ))}
                  </div>
                </div>

                {osTab === "windows" && (
                  <div className="space-y-3 animate-fade-in-up">
                    <p className="text-xs font-bold text-theme-fg">Windows Guide</p>
                    <p className="text-xs text-theme-muted leading-relaxed whitespace-pre-wrap">
                      1. Download the Windows Installer from the official setup link.\n2. Run the executable `.exe` file.\n3. Make sure to check the box "Add tool bin to System PATH" in the wizard options.\n4. Open PowerShell and run verification commands.
                    </p>
                    <code className="block rounded-lg bg-black p-3 text-[10px] text-green-400 font-mono border border-theme-border">
                      {tool.beginnerSetup}
                    </code>
                  </div>
                )}

                {osTab === "mac" && (
                  <div className="space-y-3 animate-fade-in-up">
                    <p className="text-xs font-bold text-theme-fg">macOS guide (Homebrew)</p>
                    <p className="text-xs text-theme-muted leading-relaxed">
                      Using macOS Homebrew utility makes managing dependencies simple:
                    </p>
                    <code className="block rounded-lg bg-black p-3 text-[10px] text-green-400 font-mono border border-theme-border">
                      brew install {tool.name.toLowerCase().replace(" ", "")}
                    </code>
                  </div>
                )}

                {osTab === "linux" && (
                  <div className="space-y-3 animate-fade-in-up">
                    <p className="text-xs font-bold text-theme-fg">Linux Guide (apt / dnf)</p>
                    <p className="text-xs text-theme-muted leading-relaxed">
                      Run standard terminal packaging managers to install:
                    </p>
                    <code className="block rounded-lg bg-black p-3 text-[10px] text-green-400 font-mono border border-theme-border">
                      sudo apt update && sudo apt install {tool.name.toLowerCase().replace(" ", "")}
                    </code>
                  </div>
                )}
              </section>

              {/* Steps and Commands */}
              <section className="theme-card p-6 md:p-8 space-y-4">
                <h2 className="text-xl font-bold uppercase tracking-wider text-theme-fg border-b border-theme-border pb-3">Step-by-step implementation</h2>
                <div className="text-xs text-theme-muted leading-relaxed whitespace-pre-wrap">
                  {tool.stepByStep}
                </div>
              </section>

              {/* Best practices & common mistakes */}
              <section className="theme-card p-6 md:p-8 space-y-6">
                <h2 className="text-xl font-bold uppercase tracking-wider text-theme-fg border-b border-theme-border pb-3">Shortcuts & Standards</h2>
                {tool.shortcuts && (
                  <div>
                    <h3 className="text-xs font-bold text-theme-fg">Core shortcuts & commands</h3>
                    <p className="text-xs text-theme-muted mt-2 leading-relaxed whitespace-pre-wrap">{tool.shortcuts}</p>
                  </div>
                )}
                {tool.bestPractices && (
                  <div className="pt-4 border-t border-theme-border-subtle">
                    <h3 className="text-xs font-bold text-theme-fg">Best Practices</h3>
                    <p className="text-xs text-theme-muted mt-2 leading-relaxed whitespace-pre-wrap">{tool.bestPractices}</p>
                  </div>
                )}
                {tool.mistakes && (
                  <div className="pt-4 border-t border-theme-border-subtle rounded-xl bg-red-500/[0.02] border border-red-500/10 p-4">
                    <h3 className="text-xs font-bold text-red-400">Common Mistakes to Avoid</h3>
                    <p className="text-xs text-theme-muted mt-2 leading-relaxed whitespace-pre-wrap">{tool.mistakes}</p>
                  </div>
                )}
              </section>

            </div>

            {/* Sidebar widgets (1/3 col) */}
            <div className="space-y-6">
              
              {/* Learning Timer Widget */}
              <div className="theme-card p-6 space-y-4 border-theme-accent/20 bg-theme-surface-elevated">
                <h3 className="text-xs font-black uppercase tracking-wider text-theme-accent flex items-center gap-1.5">
                  ⏱️ Active Study Timer
                </h3>
                <div className="text-center space-y-3">
                  <p className="font-mono text-3xl font-black text-white tracking-wider">
                    {formatTime(timeElapsed)}
                  </p>
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => setTimerActive(!timerActive)}
                      className={`flex h-9 px-4 items-center gap-1 rounded-xl text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                        timerActive
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          : "bg-theme-accent text-[#070b0a] hover:bg-emerald-400"
                      }`}
                    >
                      {timerActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                      {timerActive ? "Pause" : "Start"}
                    </button>
                    <button
                      onClick={() => {
                        setTimerActive(false);
                        setTimeElapsed(0);
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-theme-border bg-theme-surface hover:text-theme-fg text-theme-muted cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Verification Checklist */}
              <div className="theme-card p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-theme-accent flex items-center gap-1.5">
                  ✓ Hands-on Verification
                </h3>
                <div className="space-y-3">
                  {[
                    { key: "verifyInst" as const, label: "Verify Local Installation" },
                    { key: "runCommand" as const, label: "Run First Shell Command" },
                    { key: "configDefault" as const, label: "Configure Default Preferences" },
                    { key: "commitBuild" as const, label: "Validate Build/Run Output" },
                    { key: "connectRepo" as const, label: "Connect Remote Repository" }
                  ].map((task) => (
                    <button
                      key={task.key}
                      onClick={() => toggleChecklist(task.key)}
                      className="w-full flex items-center gap-2.5 text-left text-xs text-theme-muted hover:text-theme-fg transition cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checklist[task.key]}
                        onChange={() => {}} // Controlled via button click
                        className="rounded border-theme-border text-theme-accent focus:ring-0 shrink-0 pointer-events-none"
                      />
                      <span className={checklist[task.key] ? "line-through text-theme-muted opacity-75 font-normal" : "font-semibold"}>
                        {task.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="theme-card p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-theme-accent">Official Links</h3>
                <div className="space-y-3">
                  {tool.websiteUrl && (
                    <a
                      href={tool.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between text-xs text-theme-fg hover:text-theme-accent transition font-semibold"
                    >
                      Official Website
                      <ExternalLink className="h-3.5 w-3.5 text-theme-muted" />
                    </a>
                  )}
                  {tool.docsUrl && (
                    <a
                      href={tool.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between text-xs text-theme-fg hover:text-theme-accent transition font-semibold"
                    >
                      Documentation
                      <ExternalLink className="h-3.5 w-3.5 text-theme-muted" />
                    </a>
                  )}
                  {tool.tutorials && (
                    <a
                      href={tool.tutorials}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between text-xs text-theme-fg hover:text-theme-accent transition font-semibold"
                    >
                      Recommended Tutorial
                      <ExternalLink className="h-3.5 w-3.5 text-theme-muted" />
                    </a>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
