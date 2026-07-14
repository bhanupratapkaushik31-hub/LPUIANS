"use client";

import { usePathname } from "next/navigation";

export default function AppBackground() {
  const pathname = usePathname();

  // The landing/login page at "/" has its own high-quality video background
  const isLanding = pathname === "/";
  if (isLanding) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Dark background base color */}
      <div className="absolute inset-0 bg-[#030712]" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* Ambient Moving Glows */}
      <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[130px] animate-pulse duration-[8000ms]" />
      <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[130px] animate-pulse duration-[10000ms]" />
      <div className="absolute top-[35%] left-[55%] h-[500px] w-[500px] rounded-full bg-purple-600/5 blur-[120px]" />
    </div>
  );
}
