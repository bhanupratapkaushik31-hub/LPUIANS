"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  CheckCircle2, 
  Award, 
  Flame, 
  Search, 
  ChevronRight,
  Shield,
  Activity,
  FileText,
  Layers,
  MessageSquare,
  Bug,
  Users,
  Smartphone,
  Play,
  ChevronDown,
  Eye,
  EyeOff
} from "lucide-react";

type LandingClientContentProps = {
  isAuthenticated: boolean;
  userRole: string;
  userFullName: string;
};

type ErrorField = "registrationNumber" | "password" | null;

export default function LandingClientContent({
  isAuthenticated,
  userRole,
  userFullName,
}: LandingClientContentProps) {
  
  const router = useRouter();
  const dashboardHref = userRole === "ADMIN" ? "/admin" : "/dashboard";

  // Login form states
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [errorField, setErrorField] = useState<ErrorField>(null);
  const [isLoading, setIsLoading] = useState(false);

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

  const triggerBugReport = () => {
    window.dispatchEvent(new CustomEvent("open-bug-report"));
  };

  const triggerFeedback = () => {
    window.dispatchEvent(new CustomEvent("open-feedback"));
  };

  const scrollToIntroduction = () => {
    document.getElementById("introduction")?.scrollIntoView({ behavior: "smooth" });
  };

  // Submit handler for inline login form
  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setError("");
    setSuccess("");
    setErrorField(null);

    const normalizedReg = registrationNumber.trim().toUpperCase();

    if (!normalizedReg) {
      setError("Registration number is required.");
      setErrorField("registrationNumber");
      return;
    }

    if (!password) {
      setError("Password is required.");
      setErrorField("password");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationNumber: normalizedReg,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || data.error || "Login failed.");
        if (data.field === "registrationNumber" || data.field === "password") {
          setErrorField(data.field);
        }
        return;
      }

      setSuccess(`Welcome back, ${data.user.fullName}! Redirecting...`);

      window.setTimeout(() => {
        if (data.user?.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      }, 600);
    } catch (err) {
      console.error("Login request error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function getFormInputClass(field: "registrationNumber" | "password") {
    const base = "w-full rounded-xl border bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-300 backdrop-blur-md focus:bg-white/10";
    if (errorField === field) {
      return `${base} border-red-500/70 focus:border-red-400 focus:ring-2 focus:ring-red-500/20`;
    }
    return `${base} border-white/20 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20`;
  }

  return (
    <div className="relative w-full overflow-x-hidden bg-[#030712] text-slate-100 antialiased">
      
      {/* 1. CINEMATIC LOGIN HERO SECTION (Fullscreen viewport) */}
      <section className="relative w-full min-h-screen flex flex-col justify-between p-6 sm:p-12 text-white overflow-hidden bg-slate-950">
        
        {/* Background Looping MP4 Video */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover z-0 brightness-[0.38] contrast-[1.05]"
          style={{ objectPosition: "70% center" }}
        >
          <source 
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_204221_5339e40b-e73d-4ab0-9c65-79c18c66fd50.mp4" 
            type="video/mp4" 
          />
        </video>

        {/* Ambient Dark Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-slate-950/20 to-[#0a1b33] z-10 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-blue-500/10 blur-3xl z-10 pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-[450px] h-[450px] rounded-full bg-indigo-500/10 blur-3xl z-10 pointer-events-none" />

        {/* Top Header Navigation Overlay */}
        <header className="relative z-20 flex items-center justify-between w-full max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-black text-[#0a1b33] shadow-md transition group-hover:scale-105">
              LP
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">LPUIANS</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 rounded-full border border-white/10 bg-white/5 px-6 py-2.5 backdrop-blur-md">
            <a href="#introduction" className="text-xs font-semibold text-slate-300 hover:text-white transition">Platform</a>
            <a href="#features" className="text-xs font-semibold text-slate-300 hover:text-white transition">Academic Resources</a>
            <a href="#workflow" className="text-xs font-semibold text-slate-300 hover:text-white transition">How it Works</a>
            <a href="#gamification" className="text-xs font-semibold text-slate-300 hover:text-white transition">Streaks & XP</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                href={dashboardHref}
                className="rounded-full bg-white px-5.5 py-2 text-xs font-bold text-[#0a1b33] transition hover:bg-slate-100 shadow-lg cursor-pointer"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/signup"
                className="rounded-full bg-white px-5.5 py-2 text-xs font-bold text-[#0a1b33] transition hover:bg-slate-100 shadow-lg cursor-pointer"
              >
                Create Account
              </Link>
            )}
          </div>
        </header>

        {/* Main Hero Split Content Area */}
        <div className="relative z-20 mx-auto w-full max-w-7xl my-auto px-4 md:grid md:grid-cols-12 md:items-center md:gap-16">
          
          {/* Left Column: Headline */}
          <div className="md:col-span-7 text-left flex flex-col justify-center mb-10 md:mb-0">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 backdrop-blur-sm w-fit"
            >
              <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
              LPU Student Resource Network
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-6 font-display text-4xl font-black tracking-tight text-white sm:text-6xl md:text-7xl leading-[1.05]"
            >
              Master your semester.<br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                Build your future.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-8 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base"
            >
              Everything you need to learn smarter — organized subjects, unit-wise notes, interactive MCQ quizzes, previous year papers, and intelligent progress tracking.
            </motion.p>
          </div>

          {/* Right Column: Floating Glassmorphic Login Form / Welcome Card */}
          <div className="md:col-span-5 flex justify-center md:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-white/10 p-6.5 sm:p-8 shadow-2xl backdrop-blur-xl transition hover:border-white/20"
            >
              {isAuthenticated ? (
                /* Authenticated User Welcome Box */
                <div className="text-center py-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white text-3xl mb-5 border border-white/10">
                    👋
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">Welcome back</h2>
                  <p className="mt-2 text-sm text-slate-300 font-semibold px-2">
                    {userFullName}
                  </p>
                  <p className="mt-4 text-xs leading-relaxed text-slate-400 max-w-xs mx-auto">
                    You are currently authenticated on this platform. Access your personalized study tracker, achievements, and courses inside.
                  </p>
                  <Link
                    href={dashboardHref}
                    className="mt-8 flex w-full items-center justify-center rounded-xl bg-white px-5 py-3.5 font-bold text-[#0a1b33] hover:bg-slate-100 transition shadow-lg cursor-pointer"
                  >
                    Go to Dashboard
                  </Link>
                </div>
              ) : (
                /* Logged Out Login Form */
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold tracking-tight text-white">Student Sign In</h2>
                    <p className="text-xs text-slate-400 mt-1">Enter your credentials to continue your study tracker.</p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    {error && (
                      <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs font-semibold text-red-300">
                        ✕ {error}
                      </div>
                    )}
                    {success && (
                      <div className="rounded-xl border border-green-500/25 bg-green-500/10 p-3.5 text-xs font-semibold text-green-300">
                        ✓ {success}
                      </div>
                    )}

                    {/* Registration Number */}
                    <div>
                      <label htmlFor="regNum" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                        Registration Number
                      </label>
                      <input
                        id="regNum"
                        type="text"
                        required
                        disabled={isLoading}
                        value={registrationNumber}
                        onChange={(e) => {
                          setRegistrationNumber(e.target.value.toUpperCase());
                          if (errorField === "registrationNumber") setErrorField(null);
                          if (error) setError("");
                        }}
                        placeholder="e.g. 12204533"
                        className={getFormInputClass("registrationNumber")}
                        autoComplete="username"
                        autoCapitalize="characters"
                        spellCheck={false}
                      />
                    </div>

                    {/* Password */}
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-1.5">
                        <label htmlFor="pass" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                          Password
                        </label>
                        <Link href="/forgot-password" className="text-[10px] font-bold text-blue-400 hover:underline">
                          Forgot password?
                        </Link>
                      </div>
                      <div className="relative">
                        <input
                          id="pass"
                          type={showPassword ? "text" : "password"}
                          required
                          disabled={isLoading}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errorField === "password") setErrorField(null);
                            if (error) setError("");
                          }}
                          placeholder="••••••••"
                          className={`${getFormInputClass("password")} pr-12`}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition cursor-pointer p-0.5 rounded"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 py-3.5 text-sm font-bold text-white transition disabled:opacity-50 shadow-md cursor-pointer mt-6"
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Logging in...
                        </span>
                      ) : (
                        "Log In"
                      )}
                    </button>
                  </form>

                  {/* Create Account Link */}
                  <div className="mt-5 border-t border-white/5 pt-4 text-center">
                    <p className="text-xs text-slate-400 font-semibold">
                      Don&apos;t have an account?{" "}
                      <Link href="/signup" className="text-blue-400 hover:underline">
                        Create Account
                      </Link>
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

        </div>

        {/* Visual Scroll Cue */}
        <div className="relative z-20 mx-auto flex flex-col items-center">
          <button 
            onClick={scrollToIntroduction}
            className="group flex flex-col items-center gap-1.5 text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            <span className="font-bold tracking-widest uppercase text-[10px]">Explore LPUIANS</span>
            <ChevronDown className="h-5 w-5 animate-bounce text-blue-400" />
          </button>
        </div>
      </section>

      {/* 2. PLATFORM INTRODUCTION SECTION */}
      <section id="introduction" className="py-28 bg-[#070b19] border-y border-white/5 scroll-mt-0 relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="grid gap-16 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-400">The Student Portal</p>
              <h2 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl tracking-tight leading-tight">
                Designed by Students, Built for Excellence.
              </h2>
              <p className="mt-6 text-slate-400 text-base leading-relaxed">
                LPUIANS is a learning environment created by students to consolidate, refine, and structure the academic curriculum for Semester 1 to Semester 4. By structuring syllabus requirements into linear topic cards and practice modules, we remove the confusion of loose PDFs, broken drives, and messy chat threads.
              </p>
              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">Verified Curriculum</h4>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">Study contents matches standard syllabus codes perfectly.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">Progress Audits</h4>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">View unit-wise completion statistics in real-time.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-5 relative">
              <div className="absolute -inset-4 rounded-3xl bg-blue-500/5 [mask-image:radial-gradient(ellipse_at_center,white,transparent)]" />
              <div className="relative rounded-3xl border border-white/10 bg-white/5 p-6.5 shadow-2xl backdrop-blur-xl sm:p-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Core Platform Index</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <ul className="space-y-4 text-xs font-medium text-slate-300">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Complete syllabus mapping across four semesters</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Comprehensive lecture notes & study resources</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Self-evaluating MCQ practice sheets</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Real exam previous years question sets</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    <span>Daily streak counters & XP award systems</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHAT STUDENTS CAN ACCESS (Resource Marquee) */}
      <section className="py-10 bg-[#030712] border-b border-white/5 overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#030712] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#030712] to-transparent z-10 pointer-events-none" />

        <div className="marquee-container w-full">
          <div className="marquee-track gap-4">
            {marqueeItems.map((item, idx) => (
              <div
                key={`m1-${idx}`}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 shadow-xl hover:border-white/20 transition shrink-0 cursor-default"
              >
                {item.icon}
                <span className="text-xs font-semibold text-slate-300">{item.label}</span>
              </div>
            ))}
            {marqueeItems.map((item, idx) => (
              <div
                key={`m2-${idx}`}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 shadow-xl hover:border-white/20 transition shrink-0 cursor-default"
              >
                {item.icon}
                <span className="text-xs font-semibold text-slate-300">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. EVERYTHING YOU NEED TO STUDY SMARTER (Bento Feature Grid) */}
      <section id="features" className="py-28 max-w-7xl mx-auto px-6 lg:px-8 scroll-mt-6 text-white bg-[#030712]">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-400">Platform Catalog</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold text-white tracking-tight">
            Everything You Need to Study Smarter
          </h2>
          <p className="mt-4 text-slate-400 text-sm leading-relaxed">
            LPUIANS organizes your academic workflow into specialized modules, giving you complete clarity on subjects, topics, and exam preparation resources.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Card 1: Subjects */}
          <div className="group rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl transition duration-300 hover:border-blue-500/30 hover:shadow-blue-500/[0.02] flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-white">Course Subjects</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Browse through core academic course codes. Get access to detailed syllabus distributions and semester pathways.
              </p>
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1">
              Explore Subjects <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </p>
          </div>

          {/* Card 2: Topics */}
          <div className="group rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl transition duration-300 hover:border-indigo-500/30 hover:shadow-indigo-500/[0.02] flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-white">Unit-wise Topics</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Every unit is divided into concise, easy-to-read topic cards. Zero in on exactly what you need to prepare for quizzes.
              </p>
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
              Browse Topics <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </p>
          </div>

          {/* Card 3: Notes */}
          <div className="group rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl transition duration-300 hover:border-amber-500/30 hover:shadow-amber-500/[0.02] flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-white">Comprehensive Notes</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Download structured lecture files, study slides, and comprehensive notes files compiled by course-toppers.
              </p>
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
              Download Notes <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </p>
          </div>

          {/* Card 4: MCQs */}
          <div className="group rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl transition duration-300 hover:border-green-500/30 hover:shadow-green-500/[0.02] flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/10 text-green-400 border border-green-500/20">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-white">MCQ Practice</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Test your conceptual knowledge. Take dynamic quizzes with instant score audits and detailed answers.
              </p>
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-green-400 flex items-center gap-1">
              Start Quizzes <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </p>
          </div>

          {/* Card 5: PYQs */}
          <div className="group rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl transition duration-300 hover:border-cyan-500/30 hover:shadow-cyan-500/[0.02] flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-white">Previous Year Papers</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Study real exam question sheets. Detect recurring topics, weights distributions, and final exam structures.
              </p>
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
              Review Papers <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </p>
          </div>

          {/* Card 6: Progress Tracking */}
          <div className="group rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl transition duration-300 hover:border-emerald-500/30 hover:shadow-emerald-500/[0.02] flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Activity className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-white">Intelligent Progress</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Visual dashboards that update as you read topics, complete notes, finish quizzes, and master question sets.
              </p>
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
              View Analytics <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </p>
          </div>
        </div>
      </section>

      {/* 5. ACADEMIC RESOURCES SHOWCASE (How it Works / Linear Workflow) */}
      <section id="workflow" className="py-28 bg-[#070b19] border-y border-white/5 scroll-mt-6">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">The System</p>
            <h2 className="mt-4 font-display text-4xl font-extrabold text-white tracking-tight">
              A Structured Study Flow
            </h2>
            <p className="mt-3 text-slate-400 text-sm leading-relaxed">
              No more chaotic folders. Access curriculum resources in an orderly, logical pattern that drives real academic progress.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Select Semester", desc: "Select Semesters 1 to 4 on your dashboard to see active subject lists." },
              { step: "02", title: "Study Topics & Notes", desc: "Read unified topic sheets and download verified lecture note PDFs." },
              { step: "03", title: "Practice MCQ Quizzes", desc: "Evaluate your study retention with chapter quizzes and instant scoring feedbacks." },
              { step: "04", title: "Download PYQs", desc: "Review previous papers, notice exam patterns, and secure top CGPA marks." }
            ].map((item, idx) => (
              <div key={idx} className="relative rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-2xl">
                <span className="font-display text-3xl font-black text-indigo-500/10 absolute top-4 right-4">{item.step}</span>
                <h4 className="text-lg font-bold text-white mt-4">{item.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROGRESS & GAMIFICATION SHOWCASE (Dark and Dramatic Theme) */}
      <section id="gamification" className="py-28 bg-[#030712] text-white relative overflow-hidden scroll-mt-6 border-b border-white/5">
        {/* Animated grid overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
          <div className="editorial-grid absolute inset-0" />
        </div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="grid gap-16 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                <Flame className="h-3.5 w-3.5" /> GAMIFICATION ENGINE
              </span>
              <h2 className="mt-6 font-display text-4xl font-extrabold tracking-tight sm:text-5xl leading-tight text-white">
                Study Daily. Unlock Achievements. Accumulate XP.
              </h2>
              <p className="mt-6 text-slate-300 text-sm leading-relaxed max-w-xl">
                Stay motivated and accountable all semester. By logging in and studying daily, you build active study streaks. Gain XP points as you finish notes, topics, and MCQs. Earn platform badges to reflect your progress!
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4.5 py-3">
                  <span className="text-xl">🔥</span>
                  <div>
                    <h5 className="text-xs font-bold text-slate-100">Study Streaks</h5>
                    <p className="text-[10px] text-slate-400 font-semibold">Timezone-safe daily counter</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4.5 py-3">
                  <span className="text-xl">✨</span>
                  <div>
                    <h5 className="text-xs font-bold text-slate-100">XP Points Rewards</h5>
                    <p className="text-[10px] text-slate-400 font-semibold">For every unit completed</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8 shadow-2xl">
                <h4 className="text-base font-bold text-white border-b border-white/10 pb-4 mb-6">Learning Achievements</h4>
                <div className="grid gap-4 grid-cols-2">
                  {[
                    { title: "First Steps", desc: "Read 1st Topic Card", icon: "📚" },
                    { title: "Active Student", desc: "Log in 3 days straight", icon: "🔥" },
                    { title: "Quiz Master", desc: "Score 100% on MCQ Practice", icon: "✅" },
                    { title: "PYQ Collector", desc: "Study 5 Question Papers", icon: "📄" }
                  ].map((ach, idx) => (
                    <div key={idx} className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 flex flex-col items-center text-center hover:border-white/10 transition">
                      <span className="text-3xl mb-3">{ach.icon}</span>
                      <h5 className="text-xs font-bold text-slate-100">{ach.title}</h5>
                      <p className="text-[9px] text-slate-400 mt-1">{ach.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHATSAPP COMMUNITY */}
      <section id="community" className="py-28 max-w-7xl mx-auto px-6 lg:px-8 scroll-mt-6">
        <div className="relative overflow-hidden rounded-[32px] border border-emerald-500/20 bg-emerald-500/5 p-8 sm:p-12 md:p-16 shadow-2xl shadow-emerald-500/[0.01]">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">LPUIANS COMMUNITY</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-5xl tracking-tight">
              Learn together. Grow together.
            </h2>
            <p className="mt-4 text-slate-300 text-sm leading-relaxed max-w-xl">
              Join the official LPUIANS student community to stay connected, receive important platform updates, discover shared learning resources, and study alongside fellow class students.
            </p>
            <div className="mt-8">
              <a
                href="https://chat.whatsapp.com/J5XPC0ANoAx4vqE7sRWHMq"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-8 py-3.5 text-sm font-bold text-white transition shadow-lg shadow-emerald-600/10 cursor-pointer"
              >
                Join WhatsApp Community
                <ArrowRight className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. LPUIANS YOUTUBE */}
      <section className="py-28 bg-[#030712] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="rounded-[32px] border border-red-500/20 bg-red-500/5 p-8 sm:p-12 md:p-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 shadow-2xl shadow-red-500/[0.01]">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-red-400">LEARN BEYOND THE PLATFORM</p>
              <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl tracking-tight leading-tight">
                Watch. Learn. Level up.
              </h2>
              <p className="mt-4 text-slate-300 text-sm leading-relaxed">
                Explore LPUIANS video content, academic guidance tutorials, student study resources, and learning updates on our official YouTube channel.
              </p>
            </div>
            
            <div className="shrink-0 flex flex-col gap-4">
              {/* Custom Poster Branded Graphic */}
              <div className="relative w-64 h-36 rounded-2xl overflow-hidden border border-red-500/20 bg-slate-900 flex items-center justify-center shadow-lg group">
                <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 to-indigo-900/40 z-10" />
                <div className="absolute inset-0 bg-black/30 z-10" />
                <div className="relative z-20 flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md transition group-hover:scale-110">
                    <Play className="h-5 w-5 fill-white text-white ml-0.5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-200 uppercase tracking-widest">LPUIANS CHANNEL</span>
                </div>
              </div>
              <a
                href="https://www.youtube.com/@LPUIANS"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-500 px-6 py-3.5 text-xs font-bold text-white transition shadow-md cursor-pointer"
              >
                <Play className="h-4 w-4 fill-white text-white" /> Visit LPUIANS on YouTube
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FINAL CALL TO ACTION */}
      <section className="py-28 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/10 bg-[#0B1220]/60 p-8 sm:p-12 md:p-16 text-center flex flex-col items-center shadow-2xl backdrop-blur-xl">
          <h2 className="font-display text-4xl font-extrabold text-white sm:text-5xl tracking-tight leading-tight">
            Ready to Ace Your Semesters?
          </h2>
          <p className="mt-4 text-slate-400 text-sm max-w-md leading-relaxed">
            Register your student account to sync streak counts, log XP rewards, access subjects, and save exam progress notes timezone-safely.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            {isAuthenticated ? (
              <Link
                href={dashboardHref}
                className="w-full sm:w-auto rounded-full bg-blue-600 hover:bg-blue-500 px-8 py-3.5 text-sm font-bold text-white transition shadow-lg cursor-pointer"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="w-full sm:w-auto rounded-full bg-blue-600 hover:bg-blue-500 px-8 py-3.5 text-sm font-bold text-white transition shadow-lg cursor-pointer"
                >
                  Start Learning Now
                </Link>
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="w-full sm:w-auto rounded-full border border-white/10 bg-white/5 hover:bg-white/10 px-8 py-3.5 text-sm font-bold text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Back to Top
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 10. PREMIUM FOOTER */}
      <footer className="border-t border-white/5 bg-[#030712] py-16 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid gap-12 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 text-left border-b border-white/5 pb-12 mb-12">
            
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-2 group mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-black text-[#030712] shadow-sm">
                  LP
                </div>
                <span className="font-display text-base font-bold text-white">LPUIANS</span>
              </Link>
              <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs font-semibold">
                A student-built catalog of structured syllabus notes, interactive MCQ quizzes, and previous years question papers compiled for LPU semesters.
              </p>
            </div>
            
            <div>
              <h5 className="font-bold text-white uppercase tracking-wider text-[10px] mb-4">Explore</h5>
              <ul className="space-y-3 font-semibold text-[11px]">
                <li><Link href="/" className="hover:text-blue-400 transition">Home</Link></li>
                <li><Link href={dashboardHref} className="hover:text-blue-400 transition">Student Dashboard</Link></li>
                <li><Link href="/profile" className="hover:text-blue-400 transition">My Profile</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-white uppercase tracking-wider text-[10px] mb-4">Resources</h5>
              <ul className="space-y-3 font-semibold text-[11px]">
                <li><a href="#features" className="hover:text-blue-400 transition">Topics Index</a></li>
                <li><a href="#features" className="hover:text-blue-400 transition">Study Notes</a></li>
                <li><a href="#features" className="hover:text-blue-400 transition">MCQ Sheets</a></li>
                <li><a href="#features" className="hover:text-blue-400 transition">PYQs Library</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-white uppercase tracking-wider text-[10px] mb-4">Support</h5>
              <ul className="space-y-3 font-semibold text-[11px]">
                <li>
                  <button 
                    onClick={triggerBugReport}
                    className="hover:text-red-400 transition cursor-pointer flex items-center gap-1"
                  >
                    <Bug className="h-3 w-3" /> Report a Bug
                  </button>
                </li>
                <li>
                  <button 
                    onClick={triggerFeedback}
                    className="hover:text-blue-400 transition cursor-pointer flex items-center gap-1"
                  >
                    <MessageSquare className="h-3 w-3" /> Send Feedback
                  </button>
                </li>
                <li>
                  <a 
                    href="https://chat.whatsapp.com/J5XPC0ANoAx4vqE7sRWHMq"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition flex items-center gap-1"
                  >
                    WhatsApp Support
                  </a>
                </li>
              </ul>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-slate-500 font-bold tracking-wide">
            <p>© {new Date().getFullYear()} LPUIANS platform. All Rights Reserved.</p>
            <div className="flex gap-4">
              <span>Built with Next.js & Tailwind</span>
              <span>•</span>
              <span>Design System V2</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
