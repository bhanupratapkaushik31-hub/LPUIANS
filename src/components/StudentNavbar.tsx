"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import { useState } from "react";

export default function StudentNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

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
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white transition group-hover:bg-blue-500">
            LP
          </div>

          <div>
            <p className="font-bold tracking-tight text-white">
              <span className="text-blue-400">
                LPU
              </span>
              IANS
            </p>

            <p className="hidden text-xs text-slate-500 sm:block">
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
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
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
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span>👤</span>
            <span className="hidden sm:inline">
              Profile
            </span>
          </Link>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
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