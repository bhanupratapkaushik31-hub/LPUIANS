"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StudentNavbar() {
  const pathname = usePathname();

  const isDashboard = pathname === "/dashboard";

  return (
    <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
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
              <span className="text-blue-400">LPU</span>
              IANS
            </p>

            <p className="hidden text-xs text-slate-500 sm:block">
              Student Learning Platform
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              isDashboard
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            Dashboard
          </Link>
        </nav>
      </div>
    </header>
  );
}