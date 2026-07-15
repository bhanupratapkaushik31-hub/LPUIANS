"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, startTransition, useRef } from "react";
import { 
  LayoutDashboard, User, Shield, LogOut, Loader2, Menu, X, 
  Compass, Layers, BookOpen, Wrench, ChevronDown, Search, 
  HelpCircle, Briefcase, Globe, Target, Calculator, Award 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ThemeToggle from "@/components/ThemeToggle";
import { useTheme } from "@/context/ThemeContext";
import CommandPalette from "@/components/CommandPalette";

type StudentNavbarProps = {
  role?: string;
};

export default function StudentNavbar({ role }: StudentNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loadedRole, setLoadedRole] = useState<string | undefined>(undefined);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (role) {
      return;
    }
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.role) {
          setLoadedRole(data.role);
        }
      })
      .catch((err) => console.error("Failed to load user role dynamically:", err));
  }, [role]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    startTransition(() => {
      setIsMobileMenuOpen(false);
      setIsMoreOpen(false);
    });
  }, [pathname]);

  const activeRole = role || loadedRole;
  const isLight = resolvedTheme === "light";

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });
      if (response.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Nav categories splits
  const isDashboard = pathname === "/dashboard";
  const isExplore = pathname === "/explore";
  const isAcademics = pathname === "/academics" || pathname.startsWith("/semester") || pathname.startsWith("/subject") || pathname.startsWith("/unit");

  const appLauncherItems = [
    { href: "/practice", label: "Practice Center", icon: BookOpen },
    { href: "/roadmaps", label: "Roadmaps Library", icon: Layers },
    { href: "/tools", label: "Tools Guides", icon: Wrench },
    { href: "/explore/websites", label: "Useful Websites", icon: Globe },
    { href: "/explore/projects", label: "Project Discovery", icon: Target },
    { href: "/explore/opportunities", label: "Opportunities Hub", icon: Award },
    { href: "/tools/calculators", label: "GPA Calculators", icon: Calculator },
  ];

  return (
    <header
      className={`sticky top-0 z-50 backdrop-blur-xl transition-all duration-300 ${
        isLight
          ? "border-b border-[#051A24]/08 bg-white/88"
          : "border-b border-white/10 bg-slate-950/80"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
        
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="group flex items-center gap-3 shrink-0 select-none"
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-sm transition duration-300 group-hover:scale-105 ${
              isLight
                ? "bg-[#051A24] text-white group-hover:shadow-md"
                : "bg-white text-[#030712] group-hover:bg-slate-100 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.20)]"
            }`}
          >
            LP
          </div>

          <div className="shrink-0 flex flex-col justify-center min-w-[120px]">
            <p
              className={`font-semibold tracking-tight text-sm transition duration-300 leading-none ${
                isLight
                  ? "text-[#051A24] group-hover:text-[#0D212C]"
                  : "text-white group-hover:text-blue-400"
              }`}
            >
              LPUIANS
            </p>
            <p
              className={`hidden text-[10px] sm:block font-medium mt-1 leading-none ${
                isLight ? "text-[#273C46]/60" : "text-slate-400"
              }`}
            >
              Student Learning Platform
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {/* Dashboard Link */}
          <Link
            href="/dashboard"
            className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 shrink-0 ${
              isDashboard
                ? "text-white"
                : isLight
                ? "text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/05"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {isDashboard && (
              <motion.span
                layoutId="active-nav-indicator"
                className={`absolute inset-0 rounded-xl -z-10 ${
                  isLight ? "bg-[#051A24] shadow-sm" : "bg-blue-600 shadow-sm"
                }`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>

          {/* Academics Link */}
          <Link
            href="/academics"
            className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 shrink-0 ${
              isAcademics
                ? "text-white"
                : isLight
                ? "text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/05"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {isAcademics && (
              <motion.span
                layoutId="active-nav-indicator"
                className={`absolute inset-0 rounded-xl -z-10 ${
                  isLight ? "bg-[#051A24] shadow-sm" : "bg-blue-600 shadow-sm"
                }`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <BookOpen className="h-3.5 w-3.5" />
            <span>Academics</span>
          </Link>

          {/* Explore Link */}
          <Link
            href="/explore"
            className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 shrink-0 ${
              isExplore
                ? "text-white"
                : isLight
                ? "text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/05"
                : "text-slate-300 hover:text-white"
            }`}
          >
            {isExplore && (
              <motion.span
                layoutId="active-nav-indicator"
                className={`absolute inset-0 rounded-xl -z-10 ${
                  isLight ? "bg-[#051A24] shadow-sm" : "bg-blue-600 shadow-sm"
                }`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Compass className="h-3.5 w-3.5" />
            <span>Explore</span>
          </Link>

          {/* Search Trigger */}
          <button
            onClick={() => {
              if (pathname === "/dashboard") {
                window.dispatchEvent(new Event("focus-dashboard-search"));
              } else {
                window.dispatchEvent(new Event("toggle-command-palette"));
              }
            }}
            className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 shrink-0 cursor-pointer ${
              isLight
                ? "text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/05"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </button>

          {/* More Dropdown App Launcher */}
          <div className="relative shrink-0" ref={moreRef}>
            <button
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 cursor-pointer ${
                isMoreOpen
                  ? isLight
                    ? "bg-[#051A24]/05 text-[#051A24]"
                    : "bg-white/10 text-white"
                  : isLight
                  ? "text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/05"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <span>More</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {isMoreOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-white/10 bg-slate-900 shadow-2xl p-2.5 space-y-1 z-50">
                {appLauncherItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition"
                  >
                    <item.icon className="h-4 w-4 text-theme-accent shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-white/15 mx-1.5 shrink-0" />

          {/* Admin Panel */}
          {activeRole === "ADMIN" && (
            <Link
              href="/admin"
              className="relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/15 text-purple-400 hover:text-purple-300 shrink-0"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          {/* Theme Toggle */}
          <ThemeToggle size="sm" />

          {/* Profile / Avatar */}
          <Link
            href="/profile"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 border border-white/10 text-slate-300 hover:border-theme-accent hover:text-white transition shrink-0"
          >
            <User className="h-4 w-4" />
          </Link>

          {/* Logout button */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/20 hover:text-white px-4 py-2 text-xs font-semibold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shrink-0 min-w-[90px]"
          >
            {isLoggingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>Logout</span>
          </button>
        </nav>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle size="sm" />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              isLight
                ? "border-[#051A24]/10 bg-[#051A24]/04 text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/08"
                : "border-white/10 bg-white/5 text-slate-300 hover:text-white"
            }`}
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-4.5 w-4.5" />
            ) : (
              <Menu className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={`border-t md:hidden overflow-hidden ${
              isLight ? "border-[#051A24]/08 bg-white" : "border-white/10 bg-slate-950"
            }`}
          >
            <div className="flex flex-col gap-2.5 px-6 py-5">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white transition"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>

              <Link
                href="/academics"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white transition"
              >
                <BookOpen className="h-4 w-4" />
                <span>Academics</span>
              </Link>
              
              <Link
                href="/explore"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white transition"
              >
                <Compass className="h-4 w-4" />
                <span>Explore</span>
              </Link>

              {appLauncherItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white transition"
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}

              {/* Admin Panel for Mobile */}
              {activeRole === "ADMIN" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 bg-purple-500/5 hover:bg-purple-500/15 hover:text-white border border-purple-500/20 transition"
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin Panel</span>
                </Link>
              )}

              {/* Mobile Logout */}
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/20 hover:text-white px-4 py-3 text-xs font-semibold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <CommandPalette />
    </header>
  );
}