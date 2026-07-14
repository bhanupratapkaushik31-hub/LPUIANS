"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  Layers, 
  CheckCircle2, 
  Award, 
  Flame, 
  Search, 
  ChevronRight,
  Shield,
  Activity,
  FileText
} from "lucide-react";

type LandingClientContentProps = {
  isAuthenticated: boolean;
  userRole: string;
};

export default function LandingClientContent({
  isAuthenticated,
  userRole,
}: LandingClientContentProps) {
  
  const dashboardHref = userRole === "ADMIN" ? "/admin" : "/dashboard";

  const marqueeItems = [
    { label: "Syllabus Topics", icon: <BookOpen className="h-4 w-4 text-blue-500" /> },
    { label: "Syllabus Notes", icon: <FileText className="h-4 w-4 text-amber-500" /> },
    { label: "Exam MCQs", icon: <CheckCircle2 className="h-4 w-4 text-green-500" /> },
    { label: "Previous Years PYQs", icon: <Award className="h-4 w-4 text-indigo-500" /> },
    { label: "Study Streaks", icon: <Flame className="h-4 w-4 text-orange-500" /> },
    { label: "Progress Tracking", icon: <Activity className="h-4 w-4 text-emerald-500" /> },
    { label: "XP Rewards", icon: <Sparkles className="h-4 w-4 text-cyan-500" /> },
    { label: "Interactive Search", icon: <Search className="h-4 w-4 text-purple-500" /> }
  ];

  return (
    <div className="relative w-full overflow-x-hidden bg-[#f9fafb] text-[#0a1b33] antialiased">
      {/* Centered Large Hero Section Container */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="relative mx-auto mt-6 overflow-hidden rounded-[32px] sm:rounded-[48px] border border-slate-200/80 bg-white shadow-2xl shadow-slate-100/50 min-h-[580px] md:min-h-[640px] flex flex-col justify-between p-6 sm:p-12 md:p-16">
          {/* Subtle animated light background shape */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]">
            <div className="editorial-grid absolute inset-0 opacity-[0.8]" />
            <div className="absolute -top-32 -right-32 w-[350px] h-[350px] rounded-full bg-gradient-to-tr from-blue-100/50 to-indigo-100/50 blur-3xl opacity-60" />
            <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-cyan-50/50 to-blue-50/50 blur-3xl opacity-60" />
          </div>

          {/* Top level minimal header inside the card */}
          <div className="relative z-10 flex items-center justify-between w-full">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a1b33] text-sm font-bold text-white shadow-md">
                LP
              </div>
              <span className="font-display text-lg font-bold text-[#0a1b33]">LPUIANS</span>
            </Link>
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  className="rounded-full bg-[#0a1b33] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0a152d] shadow-sm"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-full px-4 py-2 text-xs font-semibold text-[#64748b] transition hover:text-[#0a1b33]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-full bg-[#0a1b33] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0a152d] shadow-sm"
                  >
                    Start Free
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 mx-auto max-w-3xl text-center my-12 md:my-16 flex flex-col items-center">
            {/* Live indicator tag */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping" />
              LPUIANS V2 is Live
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-6 font-display text-4xl font-extrabold tracking-tight text-[#0a1b33] sm:text-6xl md:text-7xl leading-[1.1]"
            >
              Master Your Semester.<br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">
                Build Your Future.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 max-w-xl text-sm leading-relaxed text-[#64748b] sm:text-base"
            >
              Everything you need to learn smarter — organized subjects, unit-wise topics, notes, MCQs, PYQs and intelligent progress tracking, all in one place.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto"
            >
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  className="w-full sm:w-auto rounded-full bg-[#0a1b33] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#0a152d] flex items-center justify-center gap-2 group shadow-lg shadow-slate-200"
                >
                  Access Dashboard
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="w-full sm:w-auto rounded-full bg-[#0a1b33] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#0a152d] flex items-center justify-center gap-2 group shadow-lg shadow-slate-200"
                  >
                    Start Learning
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/login"
                    className="w-full sm:w-auto rounded-full border border-slate-200 bg-white px-8 py-3 text-sm font-semibold text-[#64748b] hover:text-[#0a1b33] transition hover:bg-slate-50 flex items-center justify-center"
                  >
                    Explore Platform
                  </Link>
                </>
              )}
            </motion.div>
          </div>

          {/* Floating Hero Navigation bar at the bottom inside card */}
          <div className="relative z-10 mx-auto w-full max-w-xl pt-4">
            <div className="glass-nav mx-auto flex items-center justify-between rounded-full px-5 py-2">
              <a href="#features" className="text-xs font-semibold text-[#64748b] hover:text-[#0a1b33] transition">Features</a>
              <a href="#workflow" className="text-xs font-semibold text-[#64748b] hover:text-[#0a1b33] transition">Workflow</a>
              <a href="#gamification" className="text-xs font-semibold text-[#64748b] hover:text-[#0a1b33] transition">Analytics</a>
              <div className="h-4 w-[1px] bg-slate-200" />
              {isAuthenticated ? (
                <Link href={dashboardHref} className="text-xs font-semibold text-blue-600 hover:text-blue-500 transition flex items-center gap-1">
                  Learn <ChevronRight className="h-3 w-3" />
                </Link>
              ) : (
                <Link href="/signup" className="text-xs font-semibold text-blue-600 hover:text-blue-500 transition flex items-center gap-1">
                  Join Free <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Seamless Infinite Resource Marquee */}
      <section className="mt-12 overflow-hidden py-4 w-full relative">
        {/* Mask overlay for smooth fades */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#f9fafb] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#f9fafb] to-transparent z-10 pointer-events-none" />

        <div className="marquee-container w-full">
          <div className="marquee-track gap-4">
            {/* Primary List */}
            {marqueeItems.map((item, idx) => (
              <div
                key={`m1-${idx}`}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 shadow-sm hover:border-slate-300 transition shrink-0 cursor-default"
              >
                {item.icon}
                <span className="text-xs font-semibold text-[#64748b]">{item.label}</span>
              </div>
            ))}
            {/* Duplicated List for seamless infinite scroll */}
            {marqueeItems.map((item, idx) => (
              <div
                key={`m2-${idx}`}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 shadow-sm hover:border-slate-300 transition shrink-0 cursor-default"
              >
                {item.icon}
                <span className="text-xs font-semibold text-[#64748b]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Platform Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Core Features</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Engineered for Academic Success</h2>
          <p className="mt-3 text-slate-500 text-sm">
            Everything you need to master your engineering curriculum in a sleek, unified desktop and mobile interface.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Concise Study Notes",
              description: "Structured topics and unit-wise notes compiled specifically for computer science and engineering modules.",
              icon: <BookOpen className="h-6 w-6 text-blue-600" />,
            },
            {
              title: "Practice MCQ Quizzes",
              description: "Practice multiple-choice questions with instant scoring feedback, explanations, and progress resetting.",
              icon: <CheckCircle2 className="h-6 w-6 text-green-600" />,
            },
            {
              title: "Previous Year Papers",
              description: "Review past years' question papers to recognize repeat topics and exam pattern distributions.",
              icon: <FileText className="h-6 w-6 text-indigo-600" />,
            },
            {
              title: "Intelligent Progress",
              description: "Track completion percentage across semesters, individual subjects, and resource cards in real-time.",
              icon: <Activity className="h-6 w-6 text-emerald-600" />,
            },
            {
              title: "Gamified Streaks & XP",
              description: "Maintain active study streaks, earn XP, and unlock badges to stay motivated throughout the semester.",
              icon: <Flame className="h-6 w-6 text-orange-600" />,
            },
            {
              title: "Global Alerts Board",
              description: "Stay updated with important notices, academic alerts, and class information published by platform admins.",
              icon: <Sparkles className="h-6 w-6 text-purple-600" />,
            }
          ].map((feat, index) => (
            <div
              key={index}
              className="arch-card-interactive p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 border border-slate-100">
                  {feat.icon}
                </div>
                <h3 className="mt-6 text-lg font-bold text-[#0a1b33]">{feat.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#64748b]">{feat.description}</p>
              </div>
              <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1">
                Explore Module <ChevronRight className="h-3 w-3" />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Learning Workflow Details */}
      <section id="workflow" className="border-t border-slate-200/60 bg-white/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">The Workflow</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl leading-tight">
                A Structured Study Plan for Every Subject
              </h2>
              <p className="mt-4 text-[#64748b] text-sm leading-relaxed">
                No more scrambled PDFs and messy drive folders. LPUIANS organizes your academic workflow into linear modules so you always know what to study next.
              </p>

              <div className="mt-8 space-y-6">
                {[
                  { num: "01", title: "Study Topics", desc: "Read through concise structured content cards for all unit topics." },
                  { num: "02", title: "Review Notes", desc: "Open comprehensive PDF guides compiled specifically for your course syllabus." },
                  { num: "03", title: "Practice Questions", desc: "Test memory retention with interactive MCQ quizzes for every unit." },
                  { num: "04", title: "Review PYQs", desc: "Solve previous years' papers to confirm concepts are solid before exams." }
                ].map((step) => (
                  <div key={step.num} className="flex gap-4">
                    <span className="font-display text-xl font-bold text-indigo-300 shrink-0">{step.num}</span>
                    <div>
                      <h4 className="text-base font-bold text-[#0a1b33]">{step.title}</h4>
                      <p className="text-xs text-[#64748b] mt-1">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Premium architectural graphical element */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="arch-card p-6 md:p-8 relative overflow-hidden bg-gradient-to-br from-slate-50 to-white shadow-xl">
                <div className="editorial-grid absolute inset-0 opacity-40" />
                
                <div className="relative z-10 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <span className="text-xs font-bold text-[#64748b] tracking-wider flex items-center gap-1.5">
                      <Shield className="h-3.5 w-3.5 text-blue-500" /> Syllabus Tracker
                    </span>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Active</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>CSE326 Internet Programming</span>
                      <span className="text-indigo-600">80%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 rounded-full" style={{ width: "80%" }} />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>INT108 Python Basics</span>
                      <span className="text-[#64748b]">25%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0a1b33] rounded-full" style={{ width: "25%" }} />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[10px] font-bold text-[#64748b]">
                    <span>Total Semester Progress</span>
                    <span className="text-emerald-500 flex items-center gap-1">
                      Good Standing <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gamification Highlight Section */}
      <section id="gamification" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] border border-slate-200/80 bg-[#0a1b33] text-white p-8 sm:p-12 md:p-16">
          <div className="absolute inset-0 pointer-events-none opacity-10">
            <div className="editorial-grid absolute inset-0" />
          </div>

          <div className="relative z-10 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-400">Gamification Engine</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl leading-tight">
              Study Daily. Unlock Achievements.<br />Accumulate XP.
            </h2>
            <p className="mt-4 text-slate-300 text-sm leading-relaxed max-w-xl">
              Consistency is key to university success. Track your study habits timezone-safely with automated streaks, earn bonus XP point rewards for completed units, and build a premium profile filled with learning milestones.
            </p>

            <div className="mt-8 grid gap-4 grid-cols-2 sm:grid-cols-4">
              {[
                { title: "First Steps Badge", value: "Topic Finish", icon: "📚" },
                { title: "PYQ Solver", value: "Papers Solved", icon: "📄" },
                { title: "Daily Streak", value: "Asia/Kolkata Safe", icon: "🔥" },
                { title: "Level Up", value: "XP Points System", icon: "✨" }
              ].map((badge, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col justify-between">
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <h4 className="text-xs font-bold mt-3 text-slate-100">{badge.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{badge.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action Section */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="arch-card bg-slate-50 border border-slate-200/60 p-8 sm:p-12 md:p-16 text-center flex flex-col items-center">
          <h2 className="font-display text-3xl font-extrabold sm:text-5xl text-[#0a1b33]">
            Ready to Ace Your Semester?
          </h2>
          <p className="mt-4 text-[#64748b] text-sm max-w-md leading-relaxed">
            Get instant access to organized, updated syllabus content, quizzes, and previous years' question papers compiled by LPU students.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {isAuthenticated ? (
              <Link
                href={dashboardHref}
                className="w-full sm:w-auto rounded-full bg-[#0a1b33] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0a152d]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="w-full sm:w-auto rounded-full bg-[#0a1b33] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0a152d]"
                >
                  Start Learning Now
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto rounded-full border border-slate-200 bg-white px-8 py-3.5 text-sm font-semibold text-[#64748b] hover:text-[#0a1b33] hover:bg-slate-50 transition"
                >
                  Access My Account
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Premium minimal editorial footer */}
      <footer className="border-t border-slate-200/60 bg-white py-12 text-center text-xs text-[#64748b]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between text-left">
            <div>
              <span className="font-display text-sm font-bold text-[#0a1b33]">LPUIANS</span>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                An original academic student portal designed to index learning notes, PYQs, and MCQs for LPU courses.
              </p>
            </div>
            <div className="flex gap-8 text-[11px] font-semibold">
              <a href="#features" className="hover:text-[#0a1b33] transition">Features</a>
              <a href="#workflow" className="hover:text-[#0a1b33] transition">Workflow</a>
              <a href="#gamification" className="hover:text-[#0a1b33] transition">Analytics</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between gap-4 text-left text-[10px] text-slate-400">
            <p>© {new Date().getFullYear()} LPUIANS platform. Built with Next.js, Tailwind v4 and motion.</p>
            <p>Designed for academic improvement and exam preparation.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
