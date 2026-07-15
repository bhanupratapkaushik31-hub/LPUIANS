"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useEffect, useCallback, useRef } from "react";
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
  Play,
  ChevronDown,
  Eye,
  EyeOff,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import ThemeToggle from "@/components/ThemeToggle";

type LandingClientContentProps = {
  isAuthenticated: boolean;
  userRole: string;
  userFullName: string;
};

type ErrorField = "registrationNumber" | "password" | null;

// Hook: track which sections are in view using element IDs (avoids react-hooks/refs rule)
function useSectionInView(sectionIds: string[]) {
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (!element) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set([...prev, id]));
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(element);
      observers.push(observer);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (id: string) => visibleSections.has(id);
}

export default function LandingClientContent({
  isAuthenticated,
  userRole,
  userFullName,
}: LandingClientContentProps) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";
  const dashboardHref = userRole === "ADMIN" ? "/admin" : "/dashboard";

  // Background video & prefers-reduced-motion logic
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoError, setVideoError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // 1. Detect reduced motion settings
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);

    const video = videoRef.current;
    if (!video || mediaQuery.matches) {
      return () => mediaQuery.removeEventListener("change", listener);
    }

    const hlsUrl = "https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8";
    let hlsInstance: any = null;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = hlsUrl;
      video.addEventListener("error", () => setVideoError(true));
    } else {
      // Dynamic import of hls.js for micro bundle footprint
      import("hls.js")
        .then(({ default: Hls }) => {
          if (Hls.isSupported()) {
            hlsInstance = new Hls({ enableWorker: false });
            hlsInstance.loadSource(hlsUrl);
            hlsInstance.attachMedia(video);
            hlsInstance.on(Hls.Events.ERROR, (event: any, data: any) => {
              if (data.fatal) {
                setVideoError(true);
              }
            });
          } else {
            setVideoError(true);
          }
        })
        .catch((err) => {
          console.error("Failed to load hls.js", err);
          setVideoError(true);
        });
    }

    return () => {
      mediaQuery.removeEventListener("change", listener);
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, []);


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
    { label: "Interactive Search", icon: <Search className="h-4 w-4 text-purple-500" /> },
  ];

  const triggerBugReport = useCallback(() => {
    window.dispatchEvent(new CustomEvent("open-bug-report"));
  }, []);

  const triggerFeedback = useCallback(() => {
    window.dispatchEvent(new CustomEvent("open-feedback"));
  }, []);

  const scrollToIntroduction = useCallback(() => {
    document.getElementById("introduction")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // ─── FIX: No setTimeout delay, instant redirect after success ───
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

      setSuccess(`Welcome back, ${data.user.fullName}!`);

      // Instant redirect — no delay
      const dest = data.user?.role === "ADMIN" ? "/admin" : "/dashboard";
      router.replace(dest);
    } catch (err) {
      console.error("Login request error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  // Section scroll-reveal animations (ID-based, no JSX refs needed)
  const isInView = useSectionInView([
    "anim-intro", "anim-features", "anim-workflow",
    "anim-gamification", "anim-community", "anim-youtube", "anim-cta"
  ]);

  // ─── SHARED STYLE HELPERS ───
  const sectionBg = isLight ? "bg-white" : "bg-[#030712]";
  const textPrimary = isLight ? "text-[#051A24]" : "text-white";
  const textMuted = isLight ? "text-[#4a6276]" : "text-slate-400";
  const borderColor = isLight ? "border-[#051A24]/10" : "border-white/10";

  const inputClass = (field: "registrationNumber" | "password") => {
    const base = `w-full rounded-xl border px-4 py-3 outline-none transition text-sm ${
      isLight
        ? "bg-[#051A24]/04 text-[#051A24] placeholder:text-[#051A24]/35"
        : "bg-white/5 text-white placeholder:text-slate-400 backdrop-blur-md"
    }`;
    if (errorField === field) {
      return `${base} border-red-400/70 focus:border-red-400 focus:ring-2 focus:ring-red-400/15`;
    }
    return `${base} ${
      isLight
        ? "border-[#051A24]/12 focus:border-[#051A24] focus:ring-2 focus:ring-[#051A24]/08"
        : "border-white/15 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
    }`;
  };

  // Primary button
  const primaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#051A24] text-white font-semibold text-sm px-7 py-3 cursor-pointer transition-all duration-200 hover:bg-[#0D212C] btn-shadow-primary";

  // Secondary button (light outline)
  const secondaryBtn = isLight
    ? "inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#051A24] font-semibold text-sm px-7 py-3 cursor-pointer transition-all duration-200 hover:bg-[#f8f9fb] btn-shadow-secondary border border-[#051A24]/08"
    : "inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 text-slate-300 font-semibold text-sm px-7 py-3 cursor-pointer transition-all duration-200 hover:bg-white/10 hover:text-white";

  return (
    <div className={`relative w-full overflow-x-hidden ${sectionBg} antialiased transition-colors duration-300`}>

      {/* ══════════════════════════════════════════════
          1. HERO SECTION
          ══════════════════════════════════════════════ */}
      <section
        className={`relative w-full min-h-screen flex flex-col justify-between p-6 sm:p-12 overflow-hidden transition-colors duration-300 ${
          isLight ? "bg-white" : "bg-slate-950 text-white"
        }`}
      >
        {/* Video background (dark mode) */}
        {!isLight && (
          <>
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
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-slate-950/20 to-[#0a1b33] z-10 pointer-events-none" />
            <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-blue-500/10 blur-3xl z-10 pointer-events-none" />
            <div className="absolute -bottom-32 -left-32 w-[450px] h-[450px] rounded-full bg-indigo-500/10 blur-3xl z-10 pointer-events-none" />
          </>
        )}

        {/* Light mode: subtle gradient accent */}
        {isLight && (
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />
        )}

        {/* ── HEADER ── */}
        <header className="relative z-20 flex items-center justify-between w-full max-w-7xl mx-auto">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black shadow-md transition group-hover:scale-105 ${
                isLight
                  ? "bg-[#051A24] text-white"
                  : "bg-white text-[#0a1b33]"
              }`}
            >
              LP
            </div>
            <span
              className={`font-mondwest text-xl font-semibold tracking-tight transition ${
                isLight ? "text-[#051A24]" : "text-white"
              }`}
            >
              LPUIANS
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav
            className={`hidden md:flex items-center gap-8 rounded-full border px-6 py-2.5 backdrop-blur-md ${
              isLight
                ? "border-[#051A24]/08 bg-white/80 shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_4px_16px_rgba(0,0,0,0.05)]"
                : "border-white/10 bg-white/5"
            }`}
          >
            {["Platform", "Academic Resources", "How it Works", "Streaks & XP"].map((label, i) => {
              const hrefs = ["#introduction", "#features", "#workflow", "#gamification"];
              return (
                <a
                  key={i}
                  href={hrefs[i]}
                  className={`text-xs font-semibold transition ${
                    isLight
                      ? "text-[#273C46] hover:text-[#051A24]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle size="sm" />
            {isAuthenticated ? (
              <Link
                href={dashboardHref}
                className={primaryBtn}
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/signup"
                className={primaryBtn}
              >
                Create Account
              </Link>
            )}
          </div>
        </header>

        {/* ── MAIN HERO CONTENT ── */}
        <div className="relative z-20 mx-auto w-full max-w-7xl my-auto px-4 md:grid md:grid-cols-12 md:items-center md:gap-16 pt-16 md:pt-0">

          {/* Left Column: Headlines */}
          <div className="md:col-span-7 text-left flex flex-col justify-center mb-10 md:mb-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider w-fit ${
                isLight
                  ? "border-[#051A24]/12 bg-[#051A24]/04 text-[#051A24]"
                  : "border-white/10 bg-white/5 text-slate-300 backdrop-blur-sm"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              LPU Student Resource Network
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className={`mt-6 font-mondwest text-4xl font-semibold tracking-tight sm:text-6xl md:text-7xl leading-[1.05] ${
                isLight ? "text-[#051A24]" : "text-white"
              }`}
            >
              Master your semester.<br />
              <span
                className={
                  isLight
                    ? "text-[#0D212C]"
                    : "bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent"
                }
              >
                Build your future.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className={`mt-8 max-w-xl text-sm leading-relaxed sm:text-base ${textMuted}`}
            >
              Everything you need to learn smarter — organized subjects, unit-wise notes, interactive MCQ quizzes, previous year papers, and intelligent progress tracking.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {isAuthenticated ? (
                <Link href={dashboardHref} className={primaryBtn}>
                  Go to Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link href="/signup" className={primaryBtn}>
                    Start Learning <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={scrollToIntroduction}
                    className={secondaryBtn}
                  >
                    See Features
                  </button>
                </>
              )}
            </motion.div>
          </div>

          {/* Right Column: Login Form / Welcome Card */}
          <div className="md:col-span-5 flex justify-center md:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className={`w-full max-w-md rounded-3xl p-6.5 sm:p-8 shadow-2xl transition-all duration-300 ${
                isLight
                  ? "bg-white border border-[#051A24]/08 shadow-[0_8px_40px_rgba(5,26,36,0.10)]"
                  : "border border-white/10 bg-white/10 backdrop-blur-xl hover:border-white/20"
              }`}
            >
              {isAuthenticated ? (
                /* Authenticated Welcome Box */
                <div className="text-center py-6">
                  <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-3xl mb-5 border ${
                      isLight ? "bg-[#051A24]/04 border-[#051A24]/08" : "bg-white/10 border-white/10"
                    }`}
                  >
                    👋
                  </div>
                  <h2 className={`text-2xl font-mondwest font-semibold tracking-tight ${textPrimary}`}>
                    Welcome back
                  </h2>
                  <p className={`mt-2 text-sm font-semibold px-2 ${isLight ? "text-[#273C46]" : "text-slate-300"}`}>
                    {userFullName}
                  </p>
                  <p className={`mt-4 text-xs leading-relaxed max-w-xs mx-auto ${textMuted}`}>
                    You are currently authenticated. Access your personalized study tracker, achievements, and courses inside.
                  </p>
                  <Link
                    href={dashboardHref}
                    className={`mt-8 flex w-full items-center justify-center rounded-xl py-3.5 font-bold text-sm transition shadow-md cursor-pointer ${
                      isLight
                        ? "bg-[#051A24] text-white hover:bg-[#0D212C]"
                        : "bg-white text-[#0a1b33] hover:bg-slate-100"
                    }`}
                  >
                    Go to Dashboard
                  </Link>
                </div>
              ) : (
                /* Login Form */
                <div>
                  <div className="mb-6">
                    <h2 className={`text-2xl font-mondwest font-semibold tracking-tight ${textPrimary}`}>
                      Student Sign In
                    </h2>
                    <p className={`text-xs mt-1 ${textMuted}`}>
                      Enter your credentials to continue your study tracker.
                    </p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    {error && (
                      <div className={`rounded-xl border p-3.5 text-xs font-semibold ${
                        isLight
                          ? "border-red-200 bg-red-50 text-red-600"
                          : "border-red-500/25 bg-red-500/10 text-red-300"
                      }`}>
                        ✕ {error}
                      </div>
                    )}
                    {success && (
                      <div className={`rounded-xl border p-3.5 text-xs font-semibold ${
                        isLight
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-green-500/25 bg-green-500/10 text-green-300"
                      }`}>
                        ✓ {success}
                      </div>
                    )}

                    {/* Registration Number */}
                    <div>
                      <label
                        htmlFor="regNum"
                        className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                          isLight ? "text-[#273C46]" : "text-slate-300"
                        }`}
                      >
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
                        className={inputClass("registrationNumber")}
                        autoComplete="username"
                        autoCapitalize="characters"
                        spellCheck={false}
                      />
                    </div>

                    {/* Password */}
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-1.5">
                        <label
                          htmlFor="pass"
                          className={`block text-[10px] font-bold uppercase tracking-wider ${
                            isLight ? "text-[#273C46]" : "text-slate-300"
                          }`}
                        >
                          Password
                        </label>
                        <Link
                          href="/forgot-password"
                          className={`text-[10px] font-bold hover:underline ${
                            isLight ? "text-[#051A24]" : "text-blue-400"
                          }`}
                        >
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
                          className={`${inputClass("password")} pr-12`}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => setShowPassword(!showPassword)}
                          className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition cursor-pointer p-0.5 rounded ${
                            isLight
                              ? "text-[#4a6276] hover:text-[#051A24]"
                              : "text-slate-400 hover:text-white"
                          }`}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className={`w-full flex items-center justify-center rounded-xl py-3.5 text-sm font-bold text-white transition disabled:opacity-50 shadow-md cursor-pointer mt-5 btn-shadow-primary ${
                        isLight
                          ? "bg-[#051A24] hover:bg-[#0D212C]"
                          : "bg-blue-600 hover:bg-blue-500"
                      }`}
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
                  <div className={`mt-5 border-t pt-4 text-center ${borderColor}`}>
                    <p className={`text-xs font-semibold ${textMuted}`}>
                      Don&apos;t have an account?{" "}
                      <Link
                        href="/signup"
                        className={`font-bold hover:underline ${
                          isLight ? "text-[#051A24]" : "text-blue-400"
                        }`}
                      >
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
            className={`group flex flex-col items-center gap-1.5 text-xs transition cursor-pointer ${
              isLight ? "text-[#4a6276] hover:text-[#051A24]" : "text-slate-400 hover:text-white"
            }`}
          >
            <span className="font-bold tracking-widest uppercase text-[10px]">Explore LPUIANS</span>
            <ChevronDown className={`h-5 w-5 animate-bounce ${isLight ? "text-[#051A24]" : "text-blue-400"}`} />
          </button>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          2. MARQUEE STRIP (resource types)
          ══════════════════════════════════════════════ */}
      <section
        className={`py-10 border-y overflow-hidden relative transition-colors duration-300 ${
          isLight ? "bg-[#f8f9fb] border-[#051A24]/06" : "bg-[#030712] border-white/5"
        }`}
      >
        <div
          className={`absolute inset-y-0 left-0 w-24 bg-gradient-to-r z-10 pointer-events-none ${
            isLight ? "from-[#f8f9fb] to-transparent" : "from-[#030712] to-transparent"
          }`}
        />
        <div
          className={`absolute inset-y-0 right-0 w-24 bg-gradient-to-l z-10 pointer-events-none ${
            isLight ? "from-[#f8f9fb] to-transparent" : "from-[#030712] to-transparent"
          }`}
        />

        <div className="marquee-container w-full">
          <div className="marquee-track gap-4">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2 rounded-full border px-5 py-2.5 shrink-0 cursor-default transition ${
                  isLight
                    ? "border-[#051A24]/10 bg-white shadow-sm hover:border-[#051A24]/20 text-[#273C46]"
                    : "border-white/10 bg-white/5 shadow-xl hover:border-white/20 text-slate-300"
                }`}
              >
                {item.icon}
                <span className="text-xs font-semibold">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          3. PLATFORM INTRODUCTION
          ══════════════════════════════════════════════ */}
      <section
        id="introduction"
        className={`py-28 border-b scroll-mt-0 relative overflow-hidden transition-colors duration-300 ${
          isLight ? "bg-white border-[#051A24]/06" : "bg-[#070b19] border-white/5"
        }`}
      >
        {!isLight && (
          <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
        )}

        <div
          id="anim-intro"
          className={`max-w-7xl mx-auto px-6 lg:px-8 relative z-10 transition-all duration-700 ${
            isInView("anim-intro") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="grid gap-16 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7">
              <p className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-[#051A24]" : "text-blue-400"}`}>
                The Student Portal
              </p>
              <h2 className={`mt-4 font-mondwest text-4xl font-semibold tracking-tight sm:text-5xl leading-tight ${textPrimary}`}>
                Designed by Students, Built for Excellence.
              </h2>
              <p className={`mt-6 text-base leading-relaxed ${textMuted}`}>
                LPUIANS is a learning environment created by students to consolidate, refine, and structure the academic curriculum for Semester 1 to Semester 4. By structuring syllabus requirements into linear topic cards and practice modules, we remove the confusion of loose PDFs, broken drives, and messy chat threads.
              </p>
              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {[
                  { icon: Shield, title: "Verified Curriculum", desc: "Study contents matches standard syllabus codes perfectly.", color: isLight ? "text-[#051A24]" : "text-blue-400", bg: isLight ? "bg-[#051A24]/06 border-[#051A24]/10" : "bg-blue-500/10 border-blue-500/20" },
                  { icon: Activity, title: "Progress Audits", desc: "View unit-wise completion statistics in real-time.", color: isLight ? "text-indigo-700" : "text-indigo-400", bg: isLight ? "bg-indigo-50 border-indigo-100" : "bg-indigo-500/10 border-indigo-500/20" },
                ].map((feat, i) => (
                  <div key={i} className="flex gap-4">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${feat.bg} ${feat.color}`}>
                      <feat.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className={`font-bold ${textPrimary}`}>{feat.title}</h4>
                      <p className={`mt-1 text-xs leading-relaxed ${textMuted}`}>{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div
                className={`relative rounded-3xl border p-6.5 shadow-2xl sm:p-8 ${
                  isLight
                    ? "border-[#051A24]/08 bg-white shadow-[0_8px_40px_rgba(5,26,36,0.08)]"
                    : "border-white/10 bg-white/5 backdrop-blur-xl"
                }`}
              >
                <div className={`flex items-center justify-between border-b pb-4 mb-4 ${borderColor}`}>
                  <span className={`text-xs font-bold uppercase tracking-widest ${textMuted}`}>Core Platform Index</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <ul className={`space-y-4 text-xs font-medium ${isLight ? "text-[#273C46]" : "text-slate-300"}`}>
                  {[
                    "Complete syllabus mapping across four semesters",
                    "Comprehensive lecture notes & study resources",
                    "Self-evaluating MCQ practice sheets",
                    "Real exam previous years question sets",
                    "Daily streak counters & XP award systems",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          4. FEATURES BENTO GRID
          ══════════════════════════════════════════════ */}
      <section
        id="features"
        className={`py-28 scroll-mt-6 transition-colors duration-300 ${sectionBg}`}
      >
        <div
          id="anim-features"
          className={`max-w-7xl mx-auto px-6 lg:px-8 transition-all duration-700 ${
            isInView("anim-features") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="text-center max-w-2xl mx-auto">
            <p className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-[#051A24]" : "text-blue-400"}`}>
              Platform Catalog
            </p>
            <h2 className={`mt-4 font-mondwest text-4xl font-semibold tracking-tight ${textPrimary}`}>
              Everything You Need to Study Smarter
            </h2>
            <p className={`mt-4 text-sm leading-relaxed ${textMuted}`}>
              LPUIANS organizes your academic workflow into specialized modules, giving you complete clarity on subjects, topics, and exam preparation resources.
            </p>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: BookOpen, title: "Course Subjects", desc: "Browse through core academic course codes. Get access to detailed syllabus distributions and semester pathways.", label: "Explore Subjects", accent: isLight ? "text-[#051A24] border-[#051A24]/12 bg-[#051A24]/04" : "text-blue-400 border-blue-500/20 bg-blue-500/10", labelColor: isLight ? "text-[#051A24]" : "text-blue-400" },
              { icon: Layers, title: "Unit-wise Topics", desc: "Every unit is divided into concise, easy-to-read topic cards. Zero in on exactly what you need to prepare for quizzes.", label: "Browse Topics", accent: isLight ? "text-indigo-700 border-indigo-100 bg-indigo-50" : "text-indigo-400 border-indigo-500/20 bg-indigo-500/10", labelColor: isLight ? "text-indigo-700" : "text-indigo-400" },
              { icon: FileText, title: "Comprehensive Notes", desc: "Download structured lecture files, study slides, and comprehensive notes files compiled by course-toppers.", label: "Download Notes", accent: isLight ? "text-amber-700 border-amber-100 bg-amber-50" : "text-amber-400 border-amber-500/20 bg-amber-500/10", labelColor: isLight ? "text-amber-700" : "text-amber-600" },
              { icon: CheckCircle2, title: "MCQ Practice", desc: "Test your conceptual knowledge. Take dynamic quizzes with instant score audits and detailed answers.", label: "Start Quizzes", accent: isLight ? "text-emerald-700 border-emerald-100 bg-emerald-50" : "text-green-400 border-green-500/20 bg-green-500/10", labelColor: isLight ? "text-emerald-700" : "text-green-400" },
              { icon: Award, title: "Previous Year Papers", desc: "Study real exam question sheets. Detect recurring topics, weights distributions, and final exam structures.", label: "Review Papers", accent: isLight ? "text-cyan-700 border-cyan-100 bg-cyan-50" : "text-cyan-400 border-cyan-500/20 bg-cyan-500/10", labelColor: isLight ? "text-cyan-700" : "text-cyan-400" },
              { icon: Activity, title: "Intelligent Progress", desc: "Visual dashboards that update as you read topics, complete notes, finish quizzes, and master question sets.", label: "View Analytics", accent: isLight ? "text-[#051A24] border-[#051A24]/12 bg-[#051A24]/04" : "text-emerald-400 border-emerald-500/20 bg-emerald-500/10", labelColor: isLight ? "text-[#051A24]" : "text-emerald-400" },
            ].map((card, i) => (
              <div
                key={i}
                className={`group rounded-2xl border p-8 flex flex-col justify-between min-h-[260px] transition duration-300 cursor-default ${
                  isLight
                    ? "border-[#051A24]/08 bg-white shadow-[0_2px_12px_rgba(5,26,36,0.06)] hover:shadow-[0_6px_24px_rgba(5,26,36,0.10)] hover:border-[#051A24]/16"
                    : "border-white/10 bg-[#0B1220]/60 shadow-2xl hover:border-blue-500/20"
                }`}
              >
                <div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${card.accent}`}>
                    <card.icon className="h-6 w-6" />
                  </div>
                  <h3 className={`mt-6 text-lg font-bold ${textPrimary}`}>{card.title}</h3>
                  <p className={`mt-2 text-xs leading-relaxed ${textMuted}`}>{card.desc}</p>
                </div>
                <p className={`mt-6 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${card.labelColor}`}>
                  {card.label} <ChevronRight className="h-3 w-3 transition group-hover:translate-x-1" />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          5. WORKFLOW (How it Works)
          ══════════════════════════════════════════════ */}
      <section
        id="workflow"
        className={`py-28 border-y scroll-mt-6 transition-colors duration-300 ${
          isLight ? "bg-[#f8f9fb] border-[#051A24]/06" : "bg-[#070b19] border-white/5"
        }`}
      >
        <div
          id="anim-workflow"
          className={`max-w-7xl mx-auto px-6 lg:px-8 transition-all duration-700 ${
            isInView("anim-workflow") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="text-center max-w-xl mx-auto">
            <p className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-indigo-700" : "text-indigo-400"}`}>
              The System
            </p>
            <h2 className={`mt-4 font-mondwest text-4xl font-semibold tracking-tight ${textPrimary}`}>
              A Structured Study Flow
            </h2>
            <p className={`mt-3 text-sm leading-relaxed ${textMuted}`}>
              No more chaotic folders. Access curriculum resources in an orderly, logical pattern that drives real academic progress.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Select Semester", desc: "Select Semesters 1 to 4 on your dashboard to see active subject lists." },
              { step: "02", title: "Study Topics & Notes", desc: "Read unified topic sheets and download verified lecture note PDFs." },
              { step: "03", title: "Practice MCQ Quizzes", desc: "Evaluate your study retention with chapter quizzes and instant scoring feedbacks." },
              { step: "04", title: "Download PYQs", desc: "Review previous papers, notice exam patterns, and secure top CGPA marks." },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`relative rounded-2xl border p-6 transition ${
                  isLight
                    ? "border-[#051A24]/08 bg-white shadow-[0_2px_12px_rgba(5,26,36,0.06)]"
                    : "border-white/10 bg-[#0B1220]/60 shadow-2xl"
                }`}
              >
                <span className={`font-mondwest text-3xl font-semibold absolute top-4 right-4 ${isLight ? "text-[#051A24]/08" : "text-indigo-500/10"}`}>
                  {item.step}
                </span>
                <h4 className={`text-lg font-bold mt-4 ${textPrimary}`}>{item.title}</h4>
                <p className={`text-xs leading-relaxed mt-2 ${textMuted}`}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          6. GAMIFICATION
          ══════════════════════════════════════════════ */}
      <section
        id="gamification"
        className={`py-28 relative overflow-hidden scroll-mt-6 border-b transition-colors duration-300 ${
          isLight ? "bg-white border-[#051A24]/06" : "bg-[#030712] border-white/5"
        }`}
      >
        {!isLight && (
          <>
            <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
              <div className="editorial-grid absolute inset-0" />
            </div>
            <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />
          </>
        )}

        <div
          id="anim-gamification"
          className={`max-w-7xl mx-auto px-6 lg:px-8 relative z-10 transition-all duration-700 ${
            isInView("anim-gamification") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="grid gap-16 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                  isLight
                    ? "border-orange-200 bg-orange-50 text-orange-700"
                    : "border-blue-500/30 bg-blue-500/10 text-blue-400"
                }`}
              >
                <Flame className="h-3.5 w-3.5" /> GAMIFICATION ENGINE
              </span>
              <h2 className={`mt-6 font-mondwest text-4xl font-semibold tracking-tight sm:text-5xl leading-tight ${textPrimary}`}>
                Study Daily. Unlock Achievements. Accumulate XP.
              </h2>
              <p className={`mt-6 text-sm leading-relaxed max-w-xl ${textMuted}`}>
                Stay motivated and accountable all semester. By logging in and studying daily, you build active study streaks. Gain XP points as you finish notes, topics, and MCQs.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                {[
                  { icon: "🔥", title: "Study Streaks", desc: "Timezone-safe daily counter" },
                  { icon: "✨", title: "XP Points Rewards", desc: "For every unit completed" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-2 rounded-xl border px-4.5 py-3 ${
                      isLight
                        ? "border-[#051A24]/08 bg-[#051A24]/03"
                        : "border-white/10 bg-white/5"
                    }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <h5 className={`text-xs font-bold ${textPrimary}`}>{item.title}</h5>
                      <p className={`text-[10px] font-semibold ${textMuted}`}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div
                className={`rounded-3xl border p-6 sm:p-8 ${
                  isLight
                    ? "border-[#051A24]/08 bg-white shadow-[0_8px_40px_rgba(5,26,36,0.08)]"
                    : "border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl"
                }`}
              >
                <h4 className={`text-base font-bold border-b pb-4 mb-6 ${textPrimary} ${borderColor}`}>
                  Learning Achievements
                </h4>
                <div className="grid gap-4 grid-cols-2">
                  {[
                    { title: "First Steps", desc: "Read 1st Topic Card", icon: "📚" },
                    { title: "Active Student", desc: "Log in 3 days straight", icon: "🔥" },
                    { title: "Quiz Master", desc: "Score 100% on MCQ Practice", icon: "✅" },
                    { title: "PYQ Collector", desc: "Study 5 Question Papers", icon: "📄" },
                  ].map((ach, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl border p-4 flex flex-col items-center text-center transition ${
                        isLight
                          ? "border-[#051A24]/06 bg-[#051A24]/02 hover:border-[#051A24]/12"
                          : "border-white/5 bg-white/[0.03] hover:border-white/10"
                      }`}
                    >
                      <span className="text-3xl mb-3">{ach.icon}</span>
                      <h5 className={`text-xs font-bold ${textPrimary}`}>{ach.title}</h5>
                      <p className={`text-[9px] mt-1 ${textMuted}`}>{ach.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          7. WHATSAPP COMMUNITY
          ══════════════════════════════════════════════ */}
      <section
        id="community"
        className={`py-28 scroll-mt-6 transition-colors duration-300 ${
          isLight ? "bg-[#f8f9fb]" : ""
        }`}
      >
        <div
          id="anim-community"
          className={`max-w-7xl mx-auto px-6 lg:px-8 transition-all duration-700 ${
            isInView("anim-community") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div
            className={`relative overflow-hidden rounded-[32px] border p-8 sm:p-12 md:p-16 shadow-2xl ${
              isLight
                ? "border-emerald-100 bg-white shadow-[0_8px_40px_rgba(16,185,129,0.08)]"
                : "border-emerald-500/20 bg-emerald-500/5 shadow-emerald-500/[0.01]"
            }`}
          >
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-3xl">
              <p className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-emerald-700" : "text-emerald-400"}`}>
                LPUIANS COMMUNITY
              </p>
              <h2 className={`mt-4 font-mondwest text-3xl font-semibold sm:text-5xl tracking-tight ${textPrimary}`}>
                Learn together. Grow together.
              </h2>
              <p className={`mt-4 text-sm leading-relaxed max-w-xl ${textMuted}`}>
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
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          8. YOUTUBE SECTION
          ══════════════════════════════════════════════ */}
      <section
        className={`py-28 border-t transition-colors duration-300 ${
          isLight ? "bg-white border-[#051A24]/06" : "bg-[#030712] border-white/5"
        }`}
      >
        <div
          id="anim-youtube"
          className={`max-w-7xl mx-auto px-6 lg:px-8 transition-all duration-700 ${
            isInView("anim-youtube") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div
            className={`rounded-[32px] border p-8 sm:p-12 md:p-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 ${
              isLight
                ? "border-red-100 bg-white shadow-[0_8px_40px_rgba(239,68,68,0.06)]"
                : "border-red-500/20 bg-red-500/5 shadow-2xl shadow-red-500/[0.01]"
            }`}
          >
            <div className="max-w-xl">
              <p className={`text-xs font-bold uppercase tracking-widest ${isLight ? "text-red-600" : "text-red-400"}`}>
                LEARN BEYOND THE PLATFORM
              </p>
              <h2 className={`mt-4 font-mondwest text-3xl font-semibold sm:text-4xl tracking-tight leading-tight ${textPrimary}`}>
                Watch. Learn. Level up.
              </h2>
              <p className={`mt-4 text-sm leading-relaxed ${textMuted}`}>
                Explore LPUIANS video content, academic guidance tutorials, student study resources, and learning updates on our official YouTube channel.
              </p>
            </div>

            <div className="shrink-0 flex flex-col gap-4">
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

      {/* ══════════════════════════════════════════════
          9. FINAL CTA
          ══════════════════════════════════════════════ */}
      <section
        className={`py-28 transition-colors duration-300 ${
          isLight ? "bg-[#f8f9fb]" : ""
        }`}
      >
        <div
          id="anim-cta"
          className={`max-w-7xl mx-auto px-6 lg:px-8 transition-all duration-700 ${
            isInView("anim-cta") ? "animate-fade-in-up" : "opacity-0 translate-y-8"
          }`}
        >
          <div
            className={`rounded-[32px] border p-8 sm:p-12 md:p-16 text-center flex flex-col items-center shadow-2xl ${
              isLight
                ? "border-[#051A24]/08 bg-white shadow-[0_8px_40px_rgba(5,26,36,0.08)]"
                : "border-white/10 bg-[#0B1220]/60 backdrop-blur-xl"
            }`}
          >
            <h2 className={`font-mondwest text-4xl font-semibold sm:text-5xl tracking-tight leading-tight ${textPrimary}`}>
              Ready to Ace Your Semesters?
            </h2>
            <p className={`mt-4 text-sm max-w-md leading-relaxed ${textMuted}`}>
              Register your student account to sync streak counts, log XP rewards, access subjects, and save exam progress notes timezone-safely.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              {isAuthenticated ? (
                <Link href={dashboardHref} className={primaryBtn}>
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/signup" className={primaryBtn}>
                    Start Learning Now
                  </Link>
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className={secondaryBtn}
                  >
                    Back to Top
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          10. FOOTER
          ══════════════════════════════════════════════ */}
      <footer
        className={`border-t py-16 text-xs transition-colors duration-300 ${
          isLight
            ? "border-[#051A24]/08 bg-white text-[#4a6276]"
            : "border-white/5 bg-[#030712] text-slate-400"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className={`grid gap-12 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 text-left border-b pb-12 mb-12 ${borderColor}`}>
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-2 group mb-4">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black shadow-sm ${
                    isLight ? "bg-[#051A24] text-white" : "bg-white text-[#030712]"
                  }`}
                >
                  LP
                </div>
                <span className={`font-mondwest text-base font-semibold ${textPrimary}`}>LPUIANS</span>
              </Link>
              <p className={`text-[11px] leading-relaxed max-w-xs font-semibold ${textMuted}`}>
                A student-built catalog of structured syllabus notes, interactive MCQ quizzes, and previous years question papers compiled for LPU semesters.
              </p>
            </div>

            <div>
              <h5 className={`font-bold uppercase tracking-wider text-[10px] mb-4 ${textPrimary}`}>Explore</h5>
              <ul className={`space-y-3 font-semibold text-[11px] ${textMuted}`}>
                <li><Link href="/" className={`hover:opacity-80 transition`}>Home</Link></li>
                <li><Link href={dashboardHref} className={`hover:opacity-80 transition`}>Student Dashboard</Link></li>
                <li><Link href="/profile" className={`hover:opacity-80 transition`}>My Profile</Link></li>
              </ul>
            </div>

            <div>
              <h5 className={`font-bold uppercase tracking-wider text-[10px] mb-4 ${textPrimary}`}>Resources</h5>
              <ul className={`space-y-3 font-semibold text-[11px] ${textMuted}`}>
                <li><a href="#features" className="hover:opacity-80 transition">Topics Index</a></li>
                <li><a href="#features" className="hover:opacity-80 transition">Study Notes</a></li>
                <li><a href="#features" className="hover:opacity-80 transition">MCQ Sheets</a></li>
                <li><a href="#features" className="hover:opacity-80 transition">PYQs Library</a></li>
              </ul>
            </div>

            <div>
              <h5 className={`font-bold uppercase tracking-wider text-[10px] mb-4 ${textPrimary}`}>Support</h5>
              <ul className={`space-y-3 font-semibold text-[11px] ${textMuted}`}>
                <li>
                  <button
                    onClick={triggerBugReport}
                    className={`hover:opacity-80 transition cursor-pointer flex items-center gap-1`}
                  >
                    <Bug className="h-3 w-3" /> Report a Bug
                  </button>
                </li>
                <li>
                  <button
                    onClick={triggerFeedback}
                    className={`hover:opacity-80 transition cursor-pointer flex items-center gap-1`}
                  >
                    <MessageSquare className="h-3 w-3" /> Send Feedback
                  </button>
                </li>
                <li>
                  <a
                    href="https://chat.whatsapp.com/J5XPC0ANoAx4vqE7sRWHMq"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:opacity-80 transition flex items-center gap-1"
                  >
                    WhatsApp Support
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-bold tracking-wide ${textMuted}`}>
            <p>© {new Date().getFullYear()} LPUIANS platform. All Rights Reserved.</p>
            <div className="flex gap-4">
              <span>Built with Next.js & Tailwind</span>
              <span>•</span>
              <span>Design System V3</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
