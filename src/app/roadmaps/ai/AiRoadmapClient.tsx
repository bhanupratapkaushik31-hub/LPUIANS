"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Terminal, Save, CheckCircle, Clock, BookOpen, ChevronRight, ListCollapse, List, ArrowLeft, Play } from "lucide-react";

interface SavedRoadmap {
  id: string;
  title: string;
  careerGoal: string;
  preferences: any;
  roadmapData: any[];
  createdAt: string;
}

interface StandardCatalogItem {
  slug: string;
  title: string;
  category: string;
  difficulty: string;
}

interface AiRoadmapClientProps {
  savedRoadmaps: SavedRoadmap[];
  standardCatalog: StandardCatalogItem[];
}

export default function AiRoadmapClient({ savedRoadmaps: initialSaved, standardCatalog }: AiRoadmapClientProps) {
  const [savedRoadmaps, setSavedRoadmaps] = useState<SavedRoadmap[]>(initialSaved);
  const [mode, setMode] = useState<"form" | "generating" | "results" | "saved">("form");

  // Form states
  const [currentYear, setCurrentYear] = useState("2nd Year");
  const [semester, setSemester] = useState("3");
  const [degreeProgram, setDegreeProgram] = useState("B.Tech CSE");
  const [currentSkills, setCurrentSkills] = useState("JavaScript, Basic HTML/CSS");
  const [preferredField, setPreferredField] = useState("SOFTWARE_DEVELOPMENT");
  const [targetRole, setTargetRole] = useState("Full Stack Web Developer");
  const [availableHours, setAvailableHours] = useState("15");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [targetTimeline, setTargetTimeline] = useState("8");
  const [placementGoal, setPlacementGoal] = useState("6 Months Internship");
  const [preferredStyle, setPreferredStyle] = useState("Practical / Project-based");

  // Generator parameters
  const [steps, setSteps] = useState<string[]>([]);
  const [generatedTimeline, setGeneratedTimeline] = useState<any[]>([]);
  const [recommendedRoadmaps, setRecommendedRoadmaps] = useState<StandardCatalogItem[]>([]);
  const [activeGeneratedId, setActiveGeneratedId] = useState<string | null>(null);

  const [loadingSave, setLoadingSave] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Recommendation engine logic
  async function handleGenerate() {
    setMode("generating");
    setSteps([]);
    setIsSaved(false);

    const simulationSteps = [
      "Connecting to synthesis compiler...",
      `Analyzing target role: ${targetRole}...`,
      `Evaluating background credits: ${currentYear} (${degreeProgram})...`,
      `Assessing current skills: [${currentSkills}]...`,
      `Budgeting time logs: ${availableHours} hours/week...`,
      "Mapping matches inside core database catalogs...",
      "Compiling tailored week-by-week tasks..."
    ];

    for (let i = 0; i < simulationSteps.length; i++) {
      await new Promise((r) => setTimeout(r, 600));
      setSteps((prev) => [...prev, simulationSteps[i]]);
    }

    // Match catalog recommendations based on category/field selection
    const recommendations = standardCatalog
      .filter((r) => r.category === preferredField)
      .slice(0, 2);

    setRecommendedRoadmaps(recommendations);

    // Build timeline weeks
    const weeksCount = Number(targetTimeline);
    const timeline: any[] = [];

    for (let week = 1; week <= weeksCount; week++) {
      let title = "";
      let focus = "";
      let tasks: string[] = [];
      let resources: string[] = [];

      if (preferredField === "SOFTWARE_DEVELOPMENT") {
        if (week <= Math.ceil(weeksCount / 3)) {
          title = "Frontend Client Foundations";
          focus = `Set up local editors and master client layouts matching: ${targetRole}.`;
          tasks = [
            "Build responsive structural pages using semantic HTML5 and CSS Grid.",
            "Write basic event controls using modern JavaScript / ES6 syntax.",
            "Deploy your initial client layouts onto Vercel / GitHub Pages."
          ];
          resources = [
            "MDN: HTML & CSS guides (developer.mozilla.org)",
            "freeCodeCamp: Responsive Web Design Certificate (freecodecamp.org)"
          ];
        } else if (week <= Math.ceil(weeksCount * 0.66)) {
          title = "Integrated Framework Layer";
          focus = "Learn component rendering, props, state, and router flows.";
          tasks = [
            "Build reusable layout components using React or your target framework.",
            "Manage state hooks dynamically (useState, useEffect, useContext).",
            "Perform asynchronous Fetch API queries to dynamic databases."
          ];
          resources = [
            "React: Official Quick Start docs (react.dev)",
            "GitHub Skills: Git and GitHub branches training (skills.github.com)"
          ];
        } else {
          title = "Server & Database Integration";
          focus = "Design backend API endpoints, user authentication, and tables.";
          tasks = [
            "Construct a simple backend API server using Node.js / Express.",
            "Define relational schemas and run migrations using Prisma ORM.",
            "Deploy server pipelines onto Render/Railway and database to Supabase."
          ];
          resources = [
            "Node.js: Core API references (nodejs.org)",
            "Prisma: Getting Started tutorials (prisma.io/docs)"
          ];
        }
      } else if (preferredField === "AI_DATA") {
        if (week <= Math.ceil(weeksCount / 2)) {
          title = "Python and Data Preprocessing";
          focus = "Understand pandas DataFrame structures, cleaning, and matrices.";
          tasks = [
            "Master NumPy array vector operations and Pandas grouping queries.",
            "Plot distribution graphs using Seaborn and Matplotlib visualization.",
            "Solve 10 exploratory analysis datasets on Kaggle."
          ];
          resources = [
            "Kaggle: Learn Python and Pandas paths (kaggle.com/learn)",
            "Python Data Science Handbook"
          ];
        } else {
          title = "Model Pipelines & Deployments";
          focus = "Train supervised classification weights and deploy API endpoints.";
          tasks = [
            "Build classification trees and linear models using Scikit-Learn.",
            "Integrate pretrained LLM tokenizers using Hugging Face pipelines.",
            "Deploy a custom model inference client on Streamlit Cloud."
          ];
          resources = [
            "Scikit-Learn: Algorithm sheets (scikit-learn.org)",
            "Hugging Face: NLP and Transformers tutorials (huggingface.co/learn)"
          ];
        }
      } else {
        // Fallback CORE CS / DEVOPS / EMERGING
        if (week <= Math.ceil(weeksCount / 2)) {
          title = "Core Principles & Systems";
          focus = "Consolidate computational structures and networking layers.";
          tasks = [
            "Understand thread states, paging, and CPU process scheduling.",
            "Learn standard sorting algorithms and basic linear data structures.",
            "Configure a local virtualized server terminal environment."
          ];
          resources = [
            "GeeksforGeeks: Computer Architecture and DSA (geeksforgeeks.org)",
            "OSTEP: Operating Systems book tutorials"
          ];
        } else {
          title = "Advanced Toolings & Exercises";
          focus = "Leverage automated build parameters and solve algorithmic tasks.";
          tasks = [
            "Solve 20 medium complexity problems on LeetCode.",
            "Construct a automated container file using Docker configs.",
            "Write basic CI build test steps inside a GitHub Actions pipeline."
          ];
          resources = [
            "LeetCode: Top Interview 150 questions (leetcode.com)",
            "Docker: Get Started containers (docs.docker.com)"
          ];
        }
      }

      timeline.push({ week, title, focus, tasks, resources });
    }

    setGeneratedTimeline(timeline);
    setMode("results");
  }

  async function saveGeneratedRoadmap() {
    if (loadingSave || isSaved) return;
    setLoadingSave(true);

    try {
      const titleText = `Personalized ${targetRole} roadmap`;
      const response = await fetch("/api/roadmaps/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: titleText,
          careerGoal: targetRole,
          preferences: { currentYear, semester, degreeProgram, currentSkills, preferredField, targetRole, availableHours, experienceLevel, targetTimeline, placementGoal, preferredStyle },
          roadmapData: generatedTimeline
        })
      });

      if (response.ok) {
        const data = await response.json();
        setIsSaved(true);
        setSavedRoadmaps((prev) => [
          {
            id: data.generated.id,
            title: titleText,
            careerGoal: targetRole,
            preferences: { currentYear, semester, degreeProgram, currentSkills, preferredField, targetRole, availableHours, experienceLevel, targetTimeline, placementGoal, preferredStyle },
            roadmapData: generatedTimeline,
            createdAt: new Date().toISOString()
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error("Failed to save roadmap:", err);
    } finally {
      setLoadingSave(false);
    }
  }

  function handleSelectSaved(roadmap: SavedRoadmap) {
    setCareerGoalFromSaved(roadmap);
    setGeneratedTimeline(roadmap.roadmapData);
    setMode("results");
    setIsSaved(true);
  }

  function setCareerGoalFromSaved(roadmap: SavedRoadmap) {
    const prefs = roadmap.preferences || {};
    setCurrentYear(prefs.currentYear || "2nd Year");
    setSemester(prefs.semester || "3");
    setDegreeProgram(prefs.degreeProgram || "B.Tech CSE");
    setCurrentSkills(prefs.currentSkills || "");
    setPreferredField(prefs.preferredField || "SOFTWARE_DEVELOPMENT");
    setTargetRole(roadmap.careerGoal);
    setAvailableHours(prefs.availableHours || "15");
    setExperienceLevel(prefs.experienceLevel || "Beginner");
    setTargetTimeline(prefs.targetTimeline || "8");
    setPlacementGoal(prefs.placementGoal || "Immediate Job");
    setPreferredStyle(prefs.preferredStyle || "Practical / Project-based");
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Sub tabs navigation */}
      <div className="flex gap-3 border-b border-theme-border pb-3 justify-between items-center">
        <div className="flex gap-2.5">
          <button
            onClick={() => setMode("form")}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
              mode === "form"
                ? "bg-theme-accent text-[#070b0a]"
                : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
            }`}
          >
            Create New Plan
          </button>
          <button
            onClick={() => setMode("saved")}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
              mode === "saved"
                ? "bg-theme-accent text-[#070b0a]"
                : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
            }`}
          >
            View Saved Plans ({savedRoadmaps.length})
          </button>
        </div>
        {mode === "results" && (
          <button
            onClick={() => setMode("form")}
            className="flex items-center gap-1.5 rounded-xl border border-theme-border px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-theme-muted hover:text-theme-fg cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Edit Goals
          </button>
        )}
      </div>

      {/* 1. INPUT FORM QUESTIONNAIRE */}
      {mode === "form" && (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2 rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 md:p-8 shadow-xl space-y-5">
            <h2 className="text-xl font-bold flex items-center gap-2 border-b border-theme-border pb-3">
              <Sparkles className="h-5 w-5 text-theme-accent" />
              Academic & Career Profiler
            </h2>
            
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Degree / Program</label>
                <select
                  value={degreeProgram}
                  onChange={(e) => setDegreeProgram(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value="B.Tech CSE">B.Tech (Computer Science)</option>
                  <option value="B.Tech IT">B.Tech (Information Tech)</option>
                  <option value="B.Tech ECE">B.Tech (Electronics & Comm)</option>
                  <option value="B.Tech Mechanical">B.Tech (Mechanical Eng)</option>
                  <option value="Other">Other Science/Engineering</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-theme-muted">Current Year</label>
                  <select
                    value={currentYear}
                    onChange={(e) => setCurrentYear(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-theme-muted">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                  >
                    <option value="1">Sem 1</option>
                    <option value="2">Sem 2</option>
                    <option value="3">Sem 3</option>
                    <option value="4">Sem 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Target Career Field</label>
                <select
                  value={preferredField}
                  onChange={(e) => setPreferredField(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value="SOFTWARE_DEVELOPMENT">Software Development / Web / Apps</option>
                  <option value="AI_DATA">Artificial Intelligence and Data Science</option>
                  <option value="CORE_CS">Core Computer Science Systems</option>
                  <option value="CLOUD_DEVOPS_SECURITY">DevOps, Cloud & Cyber Security</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Target Job Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. React Developer, Data Scientist"
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Available Study Hours (Weekly)</label>
                <input
                  type="number"
                  value={availableHours}
                  onChange={(e) => setAvailableHours(e.target.value)}
                  placeholder="e.g. 15 hours"
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Current Experience Tier</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value="Beginner">Beginner (No coding background)</option>
                  <option value="Intermediate">Intermediate (Know syntax / loops)</option>
                  <option value="Advanced">Advanced (Ready for system builders)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Weeks to Complete Goal</label>
                <select
                  value={targetTimeline}
                  onChange={(e) => setTargetTimeline(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value="4">4 Weeks (Crash Program)</option>
                  <option value="8">8 Weeks (Steady Progress)</option>
                  <option value="12">12 Weeks (Comprehensive Study)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Target Career Objective</label>
                <select
                  value={placementGoal}
                  onChange={(e) => setPlacementGoal(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value="Immediate Job">Immediate Placements Recruitment</option>
                  <option value="6 Months Internship">Summer Internship Application</option>
                  <option value="General Learning">General Up-skilling</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-theme-muted">Technologies or Langs Already Known</label>
              <input
                type="text"
                value={currentSkills}
                onChange={(e) => setCurrentSkills(e.target.value)}
                placeholder="e.g. C++, Java, basic HTML/CSS (Comma separated)"
                className="mt-1.5 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs text-theme-fg outline-none focus:border-theme-accent"
              />
            </div>

            <button
              onClick={handleGenerate}
              className="w-full rounded-xl bg-theme-accent py-3.5 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition shadow-md cursor-pointer"
            >
              Synthesize Study Pathway
            </button>
          </div>

          {/* Quick tips */}
          <div className="theme-card p-6 space-y-4 h-fit">
            <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent">AI Synthesis Instructions</h3>
            <p className="text-xs text-theme-muted leading-relaxed">
              Our Recommendation Engine analyzes degree credits, semester requirements, and study time budgets to select matching pipelines from our standard directory templates. Fill in details accurately to generate a viable schedule.
            </p>
          </div>
        </div>
      )}

      {/* 2. COMPILING TERM SCAN ANIMATION */}
      {mode === "generating" && (
        <div className="theme-card p-6 md:p-8 space-y-4 max-w-3xl mx-auto bg-[#070b0a] border-theme-accent/20">
          <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent flex items-center gap-2">
            <Terminal className="h-4 w-4" /> Recommended Core Engine
          </h3>
          <div className="font-mono text-[10px] text-theme-muted space-y-1.5 leading-relaxed bg-[#020504] p-4 rounded-xl border border-theme-border">
            {steps.map((step, idx) => (
              <p key={idx} className="text-green-400">
                &gt; {step}
              </p>
            ))}
            <p className="animate-pulse text-theme-accent">&gt; Executing compiler scripts...</p>
          </div>
        </div>
      )}

      {/* 3. GENERATION RESULTS DETAILS */}
      {mode === "results" && (
        <div className="space-y-6">
          {/* Top Save Banner */}
          <div className="theme-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between border-theme-accent/20 bg-theme-surface-elevated/70 shadow-md gap-4">
            <div>
              <h3 className="text-sm font-bold">Custom Timeline Synthesized!</h3>
              <p className="text-[10px] text-theme-muted">Save this personalized timeline to lock it into your student workspace.</p>
            </div>
            
            <button
              onClick={saveGeneratedRoadmap}
              disabled={isSaved || loadingSave}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                isSaved
                  ? "bg-green-500/10 border border-green-500/20 text-green-400"
                  : "bg-theme-accent text-[#070b0a] hover:bg-emerald-400 shadow-md"
              }`}
            >
              <Save className="h-4 w-4" />
              {isSaved ? "Plan Saved" : "Save Plan"}
            </button>
          </div>

          {/* Reference standard catalog suggestions */}
          {recommendedRoadmaps.length > 0 && (
            <div className="theme-card p-6 border-emerald-500/20 bg-emerald-500/[0.01] space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400">Matching Directory Pathways Suggested</h4>
              <p className="text-[11px] text-theme-muted">We found structured curriculums matching your profile. Jump in to get checkable certificates:</p>
              <div className="flex flex-wrap gap-2.5">
                {recommendedRoadmaps.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/roadmaps/${r.slug}`}
                    className="inline-flex items-center gap-1.5 bg-theme-surface border border-theme-border hover:border-theme-accent px-3 py-1.5 rounded-xl text-[10px] font-bold text-theme-fg hover:text-theme-accent transition"
                  >
                    Start {r.title} <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Timeline Weeks list */}
          <div className="space-y-6">
            {generatedTimeline.map((week) => (
              <div key={week.week} className="theme-card p-6 md:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-theme-border pb-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full font-black text-xs bg-theme-surface border border-theme-border text-theme-accent">
                    0{week.week}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-theme-fg">Week {week.week}: {week.title}</h3>
                    <p className="text-[10px] text-theme-muted mt-0.5">{week.focus}</p>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-theme-accent flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> Action Items
                    </h4>
                    <ul className="space-y-2">
                      {week.tasks.map((task: string, tIdx: number) => (
                        <li key={tIdx} className="text-xs text-theme-muted flex gap-2 items-start">
                          <span className="text-theme-accent shrink-0 mt-0.5">•</span>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-theme-accent flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> Recommended Study References
                    </h4>
                    <ul className="space-y-2">
                      {week.resources.map((res: string, rIdx: number) => (
                        <li key={rIdx} className="text-xs text-theme-muted flex gap-2 items-start font-medium">
                          <span className="text-emerald-400 shrink-0 mt-0.5">🔗</span>
                          <span>{res}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. SAVED ROADMAPS BROWSER */}
      {mode === "saved" && (
        <div className="space-y-4">
          {savedRoadmaps.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {savedRoadmaps.map((roadmap) => (
                <div key={roadmap.id} className="theme-card p-6 flex flex-col justify-between group">
                  <div>
                    <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[8px] font-bold text-theme-accent uppercase tracking-wider">
                      {roadmap.preferences?.experienceLevel || "Beginner"} • {roadmap.roadmapData.length} Weeks
                    </span>
                    <h3 className="text-lg font-bold text-theme-fg mt-3 group-hover:text-theme-accent transition">
                      {roadmap.title}
                    </h3>
                    <p className="text-xs text-theme-muted mt-2">
                      Target Role: <span className="font-semibold text-theme-fg">{roadmap.careerGoal}</span>
                    </p>
                    <p className="text-[10px] text-theme-muted mt-1.5">
                      Created: {new Date(roadmap.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="mt-5 pt-4 border-t border-theme-border-subtle flex justify-end">
                    <button
                      onClick={() => handleSelectSaved(roadmap)}
                      className="text-xs font-bold text-theme-accent hover:underline flex items-center gap-1.5 cursor-pointer"
                    >
                      Open Roadmap <Play className="h-3 w-3 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="theme-card p-12 text-center">
              <span className="text-3xl">🏜️</span>
              <h4 className="text-sm font-bold text-theme-fg mt-4">No custom plans saved</h4>
              <p className="text-xs text-theme-muted mt-1">Go to Create New Plan tab to generate a custom timeline.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
