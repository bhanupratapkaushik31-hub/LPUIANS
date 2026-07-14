"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import { useState, useEffect } from "react";
import { LayoutDashboard, User, Shield, LogOut, Loader2 } from "lucide-react";

type StudentNavbarProps = {
  role?: string;
};

export default function StudentNavbar({ role }: StudentNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loadedRole, setLoadedRole] = useState<string | undefined>(undefined);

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

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-black text-[#030712] shadow-md transition group-hover:scale-105 group-hover:bg-slate-100">
            LP
          </div>

          <div>
            <p className="font-display font-bold tracking-tight text-white">
              LPUIANS
            </p>

            <p className="hidden text-xs text-slate-400 sm:block font-medium">
              Student Learning Platform
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-2">
          {/* Dashboard */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              isDashboard
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">
              Dashboard
            </span>
          </Link>

          {/* Profile */}
          <Link
            href="/profile"
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              isProfile
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">
              Profile
            </span>
          </Link>

          {/* Admin Panel (visible only to ADMIN role) */}
          {activeRole === "ADMIN" && (
            <Link
              href="/admin"
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                isAdmin
                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/10"
                  : "text-slate-300 hover:bg-white/5 hover:text-white border border-purple-500/20 bg-purple-500/5"
              }`}
            >
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">
                Admin Panel
              </span>
            </Link>
          )}

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-400 transition hover:bg-red-500/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {isLoggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}

            <span className="hidden sm:inline">
              {isLoggingOut
                ? "Logging out..."
                : "Logout"}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}