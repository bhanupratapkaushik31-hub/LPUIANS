"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  BookOpen, 
  FileText, 
  CheckCircle2, 
  Award, 
  Flame, 
  Activity, 
  Sparkles, 
  Search, 
  ChevronRight, 
  Users, 
  Calendar, 
  Trophy,
  LayoutDashboard,
  Clock,
  ArrowRight,
  Calculator,
  Compass,
  Star,
  ExternalLink,
  Target,
  Wrench,
  GraduationCap
} from "lucide-react";
import { getToolBrandLogo } from "@/components/ToolBrandLogos";

type Topic = {
  id: string;
  title: string;
  order: number;
};

type Note = {
  id: string;
  title: string;
  order: number;
};

type MCQ = {
  id: string;
};

type PYQ = {
  id: string;
  title: string;
};

type Unit = {
  id: string;
  number: number;
  title: string;
  description: string | null;
  topics: Topic[];
  notes: Note[];
  mcqs: MCQ[];
  pyqs: PYQ[];
};

type Subject = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  units: Unit[];
};

type Semester = {
  id: string;
  number: number;
  title: string;
  subjects: Subject[];
};

type UserAchievement = {
  achievementId: string;
};

type User = {
  fullName: string;
  registrationNumber: string;
  section: string;
  admissionYear: number;
  xpPoints: number;
  streakCount: number;
  lastActiveDate: string | null;
  achievements: UserAchievement[];
};

type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type ToolGuide = {
  id: string;
  name: string;
  category: string;
};

type ToolProgress = {
  id: string;
  status: string;
  tool: ToolGuide;
};

type SerializedRoadmap = {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  progressPercent: number;
};

type SerializedMockResult = {
  id: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  createdAt: string;
  subject: { code: string; name: string };
};

type SerializedProjectProgress = {
  id: string;
  status: string;
  project: { title: string; difficulty: string; domain: string };
};

type SerializedOpportunity = {
  id: string;
  title: string;
  organization: string;
  category: string;
  deadline: string;
};

type DashboardClientContentProps = {
  user: User;
  semesters: Semester[];
  totalSubjects: number;
  initialTopicIds: string[];
  initialNoteIds: string[];
  initialMcqIds: string[];
  initialPyqIds: string[];
  announcements: Announcement[];
  toolProgress: ToolProgress[];
  savedRoadmaps: SerializedRoadmap[];
  generatedRoadmaps: any[];
  mockResults: SerializedMockResult[];
  projectProgress: SerializedProjectProgress[];
  opportunities: SerializedOpportunity[];
};

export default function DashboardClientContent({
  user,
  semesters,
  totalSubjects,
  initialTopicIds,
  initialNoteIds,
  initialMcqIds,
  initialPyqIds,
  announcements,
  toolProgress,
  savedRoadmaps,
  generatedRoadmaps,
  mockResults,
  projectProgress,
  opportunities,
}: DashboardClientContentProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const completedTopicIds = new Set(initialTopicIds);
  const completedNoteIds = new Set(initialNoteIds);
  const attemptedMcqIds = new Set(initialMcqIds);
  const completedPyqIds = new Set(initialPyqIds);

  // Time-based greeting helper
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return "Good Morning";
    if (hrs < 17) return "Good Afternoon";
    return "Good Evening";
  };

  // Find matching items for search bar redirect suggestions
  const lowercaseQuery = searchQuery.toLowerCase().trim();
  const showSuggestions = lowercaseQuery.length > 1;

  const matchedSubjects = semesters
    .flatMap((sem) => sem.subjects)
    .filter((sub) => sub.name.toLowerCase().includes(lowercaseQuery) || sub.code.toLowerCase().includes(lowercaseQuery))
    .slice(0, 3);

  // Compute stats
  const totalTopics = semesters.reduce((acc, sem) => acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.topics.length, 0), 0), 0);
  const totalNotes = semesters.reduce((acc, sem) => acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.notes.length, 0), 0), 0);
  const totalMCQs = semesters.reduce((acc, sem) => acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.mcqs.length, 0), 0), 0);
  const totalPYQs = semesters.reduce((acc, sem) => acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.pyqs.length, 0), 0), 0);

  const totalResources = totalTopics + totalNotes + totalMCQs + totalPYQs;
  const completedCount = completedTopicIds.size + completedNoteIds.size + attemptedMcqIds.size + completedPyqIds.size;
  const totalProgressPercent = totalResources > 0 ? Math.round((completedCount / totalResources) * 100) : 0;

  // Active items for SECTION 2 (Continue where you left off)
  const activeSubject = semesters[0]?.subjects[0];
  const activeRoadmap = savedRoadmaps[0];
  const activeGenerated = generatedRoadmaps[0];
  const activeTest = mockResults[0];

  return (
    <div className="mx-auto max-w-6xl text-white space-y-16">
      
      {/* ── SECTION 1: PERSONALIZED WELCOME HERO ── */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950 p-8 md:p-12 shadow-2xl relative group">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-theme-accent/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-theme-accent/30 bg-theme-accent/10 px-4 py-1 text-xs font-semibold text-theme-accent">
              <GraduationCap className="h-4 w-4" />
              Engineering Student OS
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
              {getGreeting()}, {user.fullName.split(" ")[0]}
            </h1>
            <p className="text-xs text-slate-400 font-medium max-w-lg leading-relaxed">
              Your central workspace for curriculum maps, developer certifications, timed exam practice, and placement portfolio milestones.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-theme-surface/50 border border-white/10 p-5 rounded-2xl">
            <div className="text-center px-4 border-r border-white/10">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">XP Points</p>
              <p className="text-2xl font-black text-theme-accent mt-1">{user.xpPoints}</p>
            </div>
            <div className="text-center px-4">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Streak</p>
              <p className="text-2xl font-black text-orange-400 mt-1 flex items-center justify-center gap-1">
                <Flame className="h-5 w-5 fill-current text-orange-500" />
                {user.streakCount}d
              </p>
            </div>
          </div>
        </div>

        {/* Global Search Interface */}
        <div className="mt-8 relative max-w-xl z-10">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subjects, topics, or roadmaps... (Press Ctrl + K)"
              className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 pl-11 text-xs text-white placeholder-slate-400 outline-none focus:border-theme-accent focus:bg-slate-900 transition"
            />
            <Search className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
          </div>

          {/* Dynamic Search Suggestions Overlay */}
          {showSuggestions && (
            <div className="absolute w-full mt-2 rounded-xl border border-white/10 bg-slate-900 shadow-2xl p-4 space-y-3">
              <p className="text-[9px] uppercase font-bold text-slate-400">Search Results</p>
              {matchedSubjects.length > 0 ? (
                <div className="space-y-2">
                  {matchedSubjects.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/subject/${sub.code}`}
                      className="flex items-center justify-between text-xs hover:text-theme-accent transition"
                    >
                      <span>[{sub.code}] {sub.name}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-slate-400">No matching subjects found. Try typing another code.</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── SECTION 2: CONTINUE WHERE YOU LEFT OFF ── */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Clock className="h-5 w-5 text-theme-accent" />
          Continue Where You Left Off
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {/* Active Subject Card */}
          {activeSubject && (
            <div className="theme-card p-5 flex flex-col justify-between group">
              <div>
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-slate-400 uppercase">
                  Subject Study
                </span>
                <h3 className="mt-3 text-sm font-bold text-white group-hover:text-theme-accent transition">
                  {activeSubject.name}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Syllabus overview and notes</p>
              </div>
              <Link
                href={`/subject/${activeSubject.code}`}
                className="mt-4 text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
              >
                Open Subject <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Active Roadmap Card */}
          {activeRoadmap ? (
            <div className="theme-card p-5 flex flex-col justify-between group">
              <div>
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-theme-accent uppercase">
                  Career Roadmap
                </span>
                <h3 className="mt-3 text-sm font-bold text-white group-hover:text-theme-accent transition line-clamp-1">
                  {activeRoadmap.title}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Currently completed: {activeRoadmap.progressPercent}%</p>
              </div>
              <Link
                href={`/roadmaps/${activeRoadmap.slug}`}
                className="mt-4 text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
              >
                Resume Timeline <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : activeGenerated ? (
            <div className="theme-card p-5 flex flex-col justify-between group">
              <div>
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-theme-accent uppercase">
                  Custom timeline
                </span>
                <h3 className="mt-3 text-sm font-bold text-white group-hover:text-theme-accent transition">
                  {activeGenerated.careerGoal}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">AI Personalized Track</p>
              </div>
              <Link
                href="/roadmaps/ai"
                className="mt-4 text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
              >
                Resume Timeline <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="theme-card p-5 flex flex-col justify-between group">
              <div>
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-slate-400 uppercase">
                  Roadmaps
                </span>
                <h3 className="mt-3 text-sm font-bold text-white">No active roadmap</h3>
                <p className="text-[10px] text-slate-400 mt-1">Choose a career track to begin.</p>
              </div>
              <Link
                href="/roadmaps"
                className="mt-4 text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
              >
                Browse Roadmaps <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Active Tool Guide Card */}
          <div className="theme-card p-5 flex flex-col justify-between group">
            <div>
              <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-slate-400 uppercase">
                Tools
              </span>
              <h3 className="mt-3 text-sm font-bold text-white">Essential Tools Guides</h3>
              <p className="text-[10px] text-slate-400 mt-1">Learn Git, VS Code, Notion, Docker</p>
            </div>
            <Link
              href="/tools"
              className="mt-4 text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
            >
              Open Guides <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: YOUR ACADEMICS ── */}
      <section className="space-y-6">
        <div className="border-b border-white/10 pb-3 flex justify-between items-center">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-theme-accent" />
            Academic Progress
          </h2>
          <span className="text-xs font-bold text-slate-400">Total Progress: {totalProgressPercent}%</span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {semesters[0]?.subjects.map((sub) => (
            <div key={sub.id} className="theme-card p-5 space-y-3">
              <div>
                <span className="text-[10px] text-theme-accent font-bold uppercase tracking-wider">[{sub.code}]</span>
                <h3 className="text-sm font-bold text-white mt-1 line-clamp-1">{sub.name}</h3>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-theme-accent" style={{ width: "35%" }} />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 border-t border-white/5">
                <span>Completed: 35%</span>
                <Link href={`/subject/${sub.code}`} className="text-theme-accent hover:underline font-bold">
                  Study Guides →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 4: QUICK ACTIONS ── */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Target className="h-5 w-5 text-theme-accent" />
          Quick Actions
        </h2>
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Study Subjects", href: "/dashboard", desc: "Open Semesters", bg: "hover:border-blue-500/30" },
            { label: "MCQ practice", href: "/practice", desc: "Attempt Quizzes", bg: "hover:border-pink-500/30" },
            { label: "Mock Tests", href: "/practice/mock-tests", desc: "Simulate Exams", bg: "hover:border-orange-500/30" },
            { label: "Roadmaps", href: "/roadmaps", desc: "Career Timelines", bg: "hover:border-theme-accent/30" },
            { label: "Learn Tools", href: "/tools", desc: "Dev Guides", bg: "hover:border-indigo-500/30" },
            { label: "CGPA Calc", href: "/tools/calculators", desc: "GPAs Targeter", bg: "hover:border-emerald-500/30" }
          ].map((act, i) => (
            <Link
              key={i}
              href={act.href}
              className={`rounded-2xl border border-white/10 bg-slate-900/40 p-4 text-center group transition duration-300 hover:bg-slate-900 ${act.bg}`}
            >
              <p className="text-xs font-bold text-white group-hover:text-theme-accent transition">{act.label}</p>
              <p className="text-[9px] text-slate-400 mt-1">{act.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── SECTION 5: RECOMMENDED FOR YOU ── */}
      <section className="theme-card p-6 md:p-8 space-y-4 bg-gradient-to-r from-theme-accent/[0.02] to-blue-500/[0.02] border-theme-accent/20">
        <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent flex items-center gap-1.5">
          <Sparkles className="h-4 w-4" />
          Recommended Pathways
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
          Based on your enrollment year, we suggest targeting the **[Data Structures and Algorithms](file:///h:/OneDrive/Desktop/programming/lpuians/src/app/roadmaps/dsa)** roadmap alongside your core semesters to prepare for upcoming placements tests.
        </p>
      </section>

      {/* ── SECTION 6: ENGINEERING TOOLKIT (BRAND ICONS) ── */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Wrench className="h-5 w-5 text-theme-accent" />
          Engineering Toolkit
        </h2>
        <div className="grid gap-4 grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {[
            { name: "Git", desc: "Version Control", logo: "git" },
            { name: "GitHub", desc: "Collaboration", logo: "github" },
            { name: "VS Code", desc: "Code Editor", logo: "vscode" },
            { name: "Docker", desc: "Containers", logo: "docker" },
            { name: "Claude", desc: "AI Assistant", logo: "claude" },
            { name: "ChatGPT", desc: "AI Chatbot", logo: "chatgpt" },
            { name: "Figma", desc: "UI Design", logo: "figma" },
            { name: "Vercel", desc: "Hosting Engine", logo: "vercel" }
          ].map((tool) => (
            <Link
              key={tool.name}
              href={`/tools/${tool.name.toLowerCase()}`}
              className="rounded-xl border border-white/10 bg-slate-900/40 p-4 text-center group hover:bg-slate-900 transition flex flex-col items-center gap-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-theme-accent">
                {getToolBrandLogo(tool.name, "h-5 w-5")}
              </div>
              <div>
                <p className="text-[10px] font-bold text-white group-hover:text-theme-accent transition">{tool.name}</p>
                <p className="text-[8px] text-slate-400 mt-0.5 line-clamp-1">{tool.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── SECTION 7: ROADMAPS SUMMARY ── */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Compass className="h-5 w-5 text-theme-accent" />
          Saved Career Roadmaps
        </h2>
        {savedRoadmaps.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2">
            {savedRoadmaps.map((r) => (
              <div key={r.id} className="theme-card p-6 flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[8px] font-bold text-theme-accent uppercase tracking-wider">
                      {r.difficulty}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">{r.duration}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white group-hover:text-theme-accent transition">
                    {r.title}
                  </h3>
                </div>
                <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Progress: {r.progressPercent}%</span>
                  <Link href={`/roadmaps/${r.slug}`} className="text-xs font-bold text-theme-accent hover:underline">
                    Resume →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="theme-card p-8 text-center text-slate-400 text-xs">
            No roadmaps bookmarked. Open standard roadmaps to add them here.
          </div>
        )}
      </section>

      {/* ── SECTION 8: OPPORTUNITIES ── */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Award className="h-5 w-5 text-theme-accent" />
          Active Opportunities
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {opportunities.map((opp) => (
            <div key={opp.id} className="theme-card p-5 flex flex-col justify-between group">
              <div>
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  {opp.category.replace("_", " ")}
                </span>
                <h3 className="mt-3 text-sm font-bold text-white group-hover:text-theme-accent transition line-clamp-2">
                  {opp.title}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">{opp.organization}</p>
              </div>
              <Link
                href="/explore/opportunities"
                className="mt-4 text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
              >
                Details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 9: STUDENT UTILITIES ── */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Calculator className="h-5 w-5 text-theme-accent" />
          Student Utilities
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="theme-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Attendance Planner</h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Verify how many classes can be skipped or must be attended consecutively to sustain the mandatory 75% baseline.
            </p>
            <Link href="/tools/calculators" className="text-xs font-bold text-theme-accent hover:underline flex items-center gap-1">
              Open Tooler <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="theme-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">CGPA/SGPA Goals</h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Calculate semester grades, track grade point weights, and map academic thresholds required for top tier job filters.
            </p>
            <Link href="/tools/calculators" className="text-xs font-bold text-theme-accent hover:underline flex items-center gap-1">
              Open Calculator <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="theme-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Study Productivity Planner</h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Define your college hours vs coding slots and generate a printable target schedule sheet using active timelines.
            </p>
            <Link href="/explore/guides" className="text-xs font-bold text-theme-accent hover:underline flex items-center gap-1">
              Open Planner <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 10: PREMIUM FOOTER ── */}
      <footer className="border-t border-white/10 pt-8 pb-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="h-6 w-6 flex items-center justify-center rounded-lg bg-theme-accent text-[#070b0a] font-black text-[10px]">LP</span>
          <span className="font-semibold text-white">LPUIANS Student OS</span>
        </div>
        <p>© {new Date().getFullYear()} LPUIANS Learning Platform. Structured for student portfolio success.</p>
        <div className="flex gap-4">
          <Link href="/explore/guides" className="hover:text-white transition">Guides</Link>
          <Link href="/explore/websites" className="hover:text-white transition">Resources</Link>
          <Link href="/profile" className="hover:text-white transition">Account</Link>
        </div>
      </footer>

    </div>
  );
}
