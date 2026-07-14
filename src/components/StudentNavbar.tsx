"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import { useState, useEffect } from "react";

type StudentNavbarProps = {
  role?: string;
};

export default function StudentNavbar({ role }: StudentNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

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

  const isProfile =
    pathname === "/profile" ||
    pathname.startsWith("/profile/");

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to log out"
        );
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );

      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a1b33] text-sm font-bold text-white transition group-hover:bg-[#0a152d]">
            LP
          </div>

          <div>
            <p className="font-display font-bold tracking-tight text-[#0a1b33]">
              LPUIANS
            </p>

            <p className="hidden text-xs text-slate-500 sm:block font-medium">
              Student Learning Platform
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-2">
          {/* Dashboard */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              isDashboard
                ? "bg-[#0a1b33] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0a1b33]"
            }`}
          >
            <span>🏠</span>
            <span className="hidden sm:inline">
              Dashboard
            </span>
          </Link>

          {/* Profile */}
          <Link
            href="/profile"
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              isProfile
                ? "bg-[#0a1b33] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0a1b33]"
            }`}
          >
            <span>👤</span>
            <span className="hidden sm:inline">
              Profile
            </span>
          </Link>

          {/* Admin Panel (visible only to ADMIN role) */}
          {activeRole === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100/80"
            >
              <span>⚙️</span>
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
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-100/80 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <span>↪</span>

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