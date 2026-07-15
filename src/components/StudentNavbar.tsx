"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, startTransition } from "react";
import { LayoutDashboard, User, Shield, LogOut, Loader2, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ThemeToggle from "@/components/ThemeToggle";
import { useTheme } from "@/context/ThemeContext";

type StudentNavbarProps = {
  role?: string;
};

export default function StudentNavbar({ role }: StudentNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loadedRole, setLoadedRole] = useState<string | undefined>(undefined);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  // Close mobile menu on route change
  useEffect(() => {
    startTransition(() => {
      setIsMobileMenuOpen(false);
    });
  }, [pathname]);

  const activeRole = role || loadedRole;

  // Active navigation states
  const isDashboard = pathname === "/dashboard";
  const isProfile = pathname === "/profile" || pathname.startsWith("/profile/");
  const isAdmin = pathname.startsWith("/admin");

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to log out");
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
    }
  }

  const navLinks = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      isActive: isDashboard,
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
      isActive: isProfile,
    },
  ];

  const isLight = theme === "light";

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
          className="group flex items-center gap-3"
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black shadow-sm transition duration-300 group-hover:scale-105 ${
              isLight
                ? "bg-[#051A24] text-white group-hover:shadow-md"
                : "bg-white text-[#030712] group-hover:bg-slate-100 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.20)]"
            }`}
          >
            LP
          </div>

          <div>
            <p
              className={`font-mondwest font-semibold tracking-tight transition duration-300 ${
                isLight
                  ? "text-[#051A24] group-hover:text-[#0D212C]"
                  : "text-white group-hover:text-blue-400"
              }`}
            >
              LPUIANS
            </p>
            <p
              className={`hidden text-[11px] sm:block font-medium ${
                isLight ? "text-[#273C46]/60" : "text-slate-400"
              }`}
            >
              Student Learning Platform
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 focus:outline-none focus:ring-2 ${
                link.isActive
                  ? isLight
                    ? "text-white focus:ring-[#051A24]/20"
                    : "text-white focus:ring-blue-500/20"
                  : isLight
                  ? "text-[#273C46] hover:text-[#051A24] hover:bg-[#051A24]/05 focus:ring-[#051A24]/20"
                  : "text-slate-300 hover:text-white focus:ring-white/20"
              }`}
            >
              {link.isActive && (
                <motion.span
                  layoutId="active-nav-indicator"
                  className={`absolute inset-0 rounded-xl -z-10 ${
                    isLight
                      ? "bg-[#051A24] shadow-md"
                      : "bg-blue-600 shadow-md shadow-blue-600/10"
                  }`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <link.icon className="h-3.5 w-3.5" />
              <span>{link.label}</span>
            </Link>
          ))}

          {/* Admin Panel (visible only to ADMIN role) */}
          {activeRole === "ADMIN" && (
            <Link
              href="/admin"
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider transition duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 ${
                isAdmin
                  ? "text-white"
                  : isLight
                  ? "text-purple-700 border border-purple-400/20 bg-purple-50 hover:bg-purple-100/60"
                  : "text-slate-300 hover:text-white border border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/15"
              }`}
            >
              {isAdmin && (
                <motion.span
                  layoutId="active-nav-indicator"
                  className="absolute inset-0 rounded-xl bg-purple-600 shadow-md shadow-purple-600/10 -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Shield className="h-3.5 w-3.5" />
              <span>Admin Panel</span>
            </Link>
          )}

          {/* Theme Toggle */}
          <ThemeToggle size="sm" />

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500/25 ${
              isLight
                ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
                : "border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/20 hover:text-white"
            }`}
          >
            {isLoggingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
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
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider transition duration-150 ${
                    link.isActive
                      ? isLight
                        ? "bg-[#051A24] text-white shadow-md"
                        : "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                      : isLight
                      ? "text-[#273C46] bg-[#051A24]/04 hover:bg-[#051A24]/08 hover:text-[#051A24]"
                      : "text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <link.icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              ))}

              {/* Admin Panel for Mobile */}
              {activeRole === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider transition duration-150 ${
                    isAdmin
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/10"
                      : isLight
                      ? "text-purple-700 bg-purple-50 hover:bg-purple-100/60 border border-purple-200"
                      : "text-slate-300 bg-purple-500/5 hover:bg-purple-500/15 hover:text-white border border-purple-500/20"
                  }`}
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
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-xs font-semibold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
                  isLight
                    ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                    : "border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/20 hover:text-white"
                }`}
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span>
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}