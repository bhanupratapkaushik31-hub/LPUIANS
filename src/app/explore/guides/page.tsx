"use client";

import React, { useState } from "react";
import StudentNavbar from "@/components/StudentNavbar";
import { BookOpen, Compass, Briefcase, Award, Zap, Clock, Users, ArrowRight, Save, Layout } from "lucide-react";

export default function StudentGuidesPage() {
  const [activeCategory, setActiveCategory] = useState<"firstyear" | "productivity" | "career">("firstyear");

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Knowledge Base Guides</p>
            <h1 className="mt-2 text-4xl font-black">Student Success Handbooks</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Step-by-step guides helping you navigate first year, balance academics with developer skills, manage time, and build a career.
            </p>
          </div>

          {/* Navigation Category Tabs */}
          <div className="mt-8 flex flex-wrap gap-2.5 border-b border-theme-border pb-4">
            <button
              onClick={() => setActiveCategory("firstyear")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                activeCategory === "firstyear"
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
              }`}
            >
              <Zap className="h-4 w-4" />
              First-Year Starter Guide
            </button>
            <button
              onClick={() => setActiveCategory("productivity")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                activeCategory === "productivity"
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
              }`}
            >
              <Clock className="h-4 w-4" />
              Productivity & Planner
            </button>
            <button
              onClick={() => setActiveCategory("career")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                activeCategory === "career"
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Career & Placement Pathways
            </button>
          </div>

          {/* Tab contents */}
          <div className="mt-8">
            {activeCategory === "firstyear" && <FirstYearGuide />}
            {activeCategory === "productivity" && <ProductivityGuide />}
            {activeCategory === "career" && <CareerGuide />}
          </div>
        </div>
      </main>
    </div>
  );
}

// ── 1. FIRST YEAR STARTER GUIDE ──
function FirstYearGuide() {
  const steps = [
    { title: "Step 1: Decode Your University System", desc: "Understand your credit system. Every course has credits (typically 2 to 4). CGPA is a weighted average based on these credits. Set a target of 8.00+ CGPA in the first semester, as it's the easiest semester to score high." },
    { title: "Step 2: Setup Your Developer Environment", desc: "Install VS Code and configure basic extensions (Prettier, Auto Close Tag). Download Git and configure GitHub Desktop to host your project folders easily." },
    { title: "Step 3: Setup LinkedIn & GitHub Profiles", desc: "Set up a clean professional GitHub profile to showcase commits. Create a LinkedIn profile displaying your university, program, and interests. Start networking with seniors." },
    { title: "Step 4: Pick Your First Language", desc: "Don't learn 5 languages. Focus on object-oriented programming concepts using either C++ or Java. Master variables, loops, arrays, pointers/references, recursion, and object models." }
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Steps panel */}
      <div className="lg:col-span-2 space-y-6">
        {steps.map((st, i) => (
          <div key={i} className="theme-card p-6 md:p-8 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-theme-accent/5 rounded-full blur-xl pointer-events-none" />
            <h3 className="text-lg font-bold text-theme-fg">{st.title}</h3>
            <p className="text-xs text-theme-muted leading-relaxed whitespace-pre-wrap">{st.desc}</p>
          </div>
        ))}
      </div>

      {/* Sidebar stats/guideline cards */}
      <div className="space-y-6">
        <div className="theme-card p-6 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent">University Terms</h3>
          <div className="space-y-3 text-xs leading-relaxed">
            <div>
              <p className="font-bold text-theme-fg">Credits</p>
              <p className="text-theme-muted">The value points of a course. High credit courses impact your GPA the most.</p>
            </div>
            <div className="border-t border-theme-border-subtle pt-3">
              <p className="font-bold text-theme-fg">Internal Marks (CA)</p>
              <p className="text-theme-muted">Continuous Assessment (assignments, quizzes, class attendance) accounts for 40% of the total score.</p>
            </div>
            <div className="border-t border-theme-border-subtle pt-3">
              <p className="font-bold text-theme-fg">MST & EST Exams</p>
              <p className="text-theme-muted">MST (Mid Term) accounts for 30%, and EST (End Term) accounts for 30% of your total course grade.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 2. PRODUCTIVITY & WEEKLY PLANNER ──
function ProductivityGuide() {
  const [collegeHours, setCollegeHours] = useState(7);
  const [studyHours, setStudyHours] = useState(1);
  const [skillHours, setSkillHours] = useState(2);
  const [isCalculated, setIsCalculated] = useState(false);

  // Weekly layout calculator
  const sleepHours = 8;
  const transitHours = 1;
  const totalDayHours = 24;
  
  const freeHours = totalDayHours - sleepHours - transitHours - collegeHours - studyHours - skillHours;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Input Planner Form */}
      <div className="lg:col-span-2 rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl space-y-6">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-theme-accent" />
            Interactive Weekly Study Planner
          </h2>
          <p className="text-xs text-theme-muted mt-1">Input your average daily schedule parameters to build a realistic time budget.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted flex justify-between">
              <span>Daily College / Class Hours:</span>
              <span className="font-bold text-theme-fg">{collegeHours} hrs</span>
            </label>
            <input
              type="range"
              min={4}
              max={10}
              value={collegeHours}
              onChange={(e) => setCollegeHours(Number(e.target.value))}
              className="w-full accent-theme-accent h-1.5 bg-theme-surface rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted flex justify-between">
              <span>Daily Academic Study / Revision:</span>
              <span className="font-bold text-theme-fg">{studyHours} hrs</span>
            </label>
            <input
              type="range"
              min={0}
              max={4}
              value={studyHours}
              onChange={(e) => setStudyHours(Number(e.target.value))}
              className="w-full accent-theme-accent h-1.5 bg-theme-surface rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted flex justify-between">
              <span>Daily Coding / Technical Skills learning:</span>
              <span className="font-bold text-theme-fg">{skillHours} hrs</span>
            </label>
            <input
              type="range"
              min={0}
              max={6}
              value={skillHours}
              onChange={(e) => setSkillHours(Number(e.target.value))}
              className="w-full accent-theme-accent h-1.5 bg-theme-surface rounded-lg cursor-pointer"
            />
          </div>
        </div>

        <button
          onClick={() => setIsCalculated(true)}
          className="w-full rounded-xl bg-theme-accent py-3 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition cursor-pointer"
        >
          Generate Study Routine
        </button>

        {isCalculated && (
          <div className="pt-6 border-t border-theme-border space-y-4 animate-fade-in-up">
            <h3 className="text-sm font-bold text-theme-fg flex items-center gap-1.5">
              <Layout className="h-4 w-4 text-theme-accent" />
              Generated Daily Budget Breakdown
            </h3>
            <div className="grid gap-3 sm:grid-cols-4 text-center">
              <div className="rounded-xl bg-theme-surface border border-theme-border p-3">
                <p className="text-[9px] uppercase font-bold text-theme-muted">Sleep</p>
                <p className="text-lg font-black text-theme-fg mt-1">8 Hrs</p>
              </div>
              <div className="rounded-xl bg-theme-surface border border-theme-border p-3">
                <p className="text-[9px] uppercase font-bold text-theme-muted">College & Transit</p>
                <p className="text-lg font-black text-theme-fg mt-1">{collegeHours + transitHours} Hrs</p>
              </div>
              <div className="rounded-xl bg-theme-surface border border-theme-border p-3">
                <p className="text-[9px] uppercase font-bold text-theme-accent">Productive Tasks</p>
                <p className="text-lg font-black text-theme-accent mt-1">{studyHours + skillHours} Hrs</p>
              </div>
              <div className="rounded-xl bg-theme-surface border border-theme-border p-3">
                <p className="text-[9px] uppercase font-bold text-theme-muted">Leisure / Free</p>
                <p className="text-lg font-black text-theme-fg mt-1">{freeHours} Hrs</p>
              </div>
            </div>
            <p className="text-[10px] text-theme-muted italic">
              *Note: This layout allocates 8 hours of sleep and 1 hour of transit daily. Maintain consistency rather than working 15 hour days.
            </p>
          </div>
        )}
      </div>

      {/* Side insights */}
      <div className="space-y-6">
        <div className="theme-card p-6 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent">Time Management Rules</h3>
          <div className="space-y-3 text-xs leading-relaxed">
            <div>
              <p className="font-bold text-theme-fg">College vs Coding Balance</p>
              <p className="text-theme-muted">Attend classes actively to maintain 75% attendance easily. Block 2 hours every evening strictly for coding skills.</p>
            </div>
            <div className="border-t border-theme-border-subtle pt-3">
              <p className="font-bold text-theme-fg">Escape Tutorial Hell</p>
              <p className="text-theme-muted">Don't just watch videos. Spend 20% of time watching a tutorial, and 80% building mini-projects or solving coding challenges.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 3. CAREER & PLACEMENT ROADMAP PATHWAY ──
function CareerGuide() {
  const roadmapYears = [
    { year: "Year 1: Foundation Tiers", desc: "Master C++ or Java logic. Build clean CLI tools. Keep CGPA above 8.00. Set up Github and LinkedIn.", color: "text-blue-400" },
    { year: "Year 2: Development & Skills", desc: "Learn frontend development (HTML, CSS, JS, React) or Data Science. Begin solving DSA questions on LeetCode/HackerRank.", color: "text-violet-400" },
    { year: "Year 3: DSA + Projects + Internships", desc: "Master DSA, practice solving Medium/Hard questions. Build 2 advanced projects (Full stack/ML models). Apply for summer internships on LinkedIn, Unstop.", color: "text-indigo-400" },
    { year: "Year 4: Mock Tests & Placements", desc: "Solve mock aptitude and technical coding assessments. Build resume drafts, practice HR questions, and crack placements.", color: "text-green-400" }
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Career steps panel */}
      <div className="lg:col-span-2 space-y-6">
        {roadmapYears.map((item, index) => (
          <div key={index} className="theme-card p-6 md:p-8 space-y-3 relative overflow-hidden flex gap-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-theme-accent/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-black text-sm bg-theme-surface border border-theme-border text-theme-accent">
              {index + 1}
            </div>
            <div>
              <h3 className={`text-lg font-bold ${item.color}`}>{item.year}</h3>
              <p className="text-xs text-theme-muted leading-relaxed mt-2">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Side insights */}
      <div className="space-y-6">
        <div className="theme-card p-6 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent">Portfolio Guidelines</h3>
          <div className="space-y-3 text-xs leading-relaxed">
            <div>
              <p className="font-bold text-theme-fg">Resume Formatting</p>
              <p className="text-theme-muted">Use clean, single-page, ATS-friendly templates (like Jake's Resume in LaTeX). Focus on metrics and actions.</p>
            </div>
            <div className="border-t border-theme-border-subtle pt-3">
              <p className="font-bold text-theme-fg">Open Source Contributions</p>
              <p className="text-theme-muted">Contribute to open source projects on GitHub to show real collaborative coding experience.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
