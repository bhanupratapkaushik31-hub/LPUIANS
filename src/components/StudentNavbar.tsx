"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { LayoutDashboard, User, Shield, LogOut, Loader2, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type StudentNavbarProps = {
  role?: string;
};

export default function StudentNavbar({ role }: StudentNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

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
    setIsMobileMenuOpen(false);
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

      router.replace("/login");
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

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-black text-[#030712] shadow-md transition duration-300 group-hover:scale-105 group-hover:bg-slate-100 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.25)]">
            LP
          </div>

          <div>
            <p className="font-display font-bold tracking-tight text-white transition duration-300 group-hover:text-blue-400">
              LPUIANS
            </p>

            <p className="hidden text-xs text-slate-400 sm:block font-medium">
              Student Learning Platform
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                link.isActive
                  ? "text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {link.isActive && (
                <motion.span
                  layoutId="active-nav-indicator"
                  className="absolute inset-0 rounded-xl bg-blue-600 shadow-md shadow-blue-600/10 -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <link.icon className="h-4 w-4" />
              <span>{link.label}</span>
            </Link>
          ))}

          {/* Admin Panel (visible only to ADMIN role) */}
          {activeRole === "ADMIN" && (
            <Link
              href="/admin"
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 ${
                isAdmin
                  ? "text-white"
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
              <Shield className="h-4 w-4" />
              <span>Admin Panel</span>
            </Link>
          )}

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-400 transition hover:bg-red-500/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500/25"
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
        </nav>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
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
            className="border-t border-white/10 bg-slate-950 md:hidden overflow-hidden"
          >
            <div className="flex flex-col gap-3 px-6 py-5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition duration-150 ${
                    link.isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                      : "text-slate-300 bg-white/5 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <link.icon className="h-4.5 w-4.5" />
                  <span>{link.label}</span>
                </Link>
              ))}

              {/* Admin Panel for Mobile */}
              {activeRole === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition duration-150 ${
                    isAdmin
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/10"
                      : "text-slate-300 bg-purple-500/5 hover:bg-purple-500/15 hover:text-white border border-purple-500/20"
                  }`}
                >
                  <Shield className="h-4.5 w-4.5" />
                  <span>Admin Panel</span>
                </Link>
              )}

              {/* Mobile Logout */}
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-red-400 transition hover:bg-red-500/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : (
                  <LogOut className="h-4.5 w-4.5" />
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