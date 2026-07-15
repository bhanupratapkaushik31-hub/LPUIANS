"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, Theme } from "@/context/ThemeContext";

interface ThemeToggleProps {
  className?: string;
  size?: "sm" | "md";
}

export default function ThemeToggle({ className = "", size = "md" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  const options: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark",  label: "Dark",  icon: Moon },
    { value: "system",label: "System",icon: Monitor },
  ];

  const isSm = size === "sm";

  return (
    <div
      className={`inline-flex items-center rounded-full ${
        isLight
          ? "bg-[#eef2f1] border border-[#c8d5d2]"
          : "bg-slate-900/60 border border-white/10"
      } backdrop-blur-sm ${isSm ? "p-0.5 gap-0.5" : "p-1 gap-1"} ${className}`}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const isActive = theme === opt.value;

        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTheme(opt.value)}
            aria-label={`Switch theme to ${opt.label}`}
            title={opt.label}
            className={`relative flex items-center gap-1 rounded-full uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              isSm ? "h-6 px-2 text-[10px]" : "h-7 px-3 text-[10px] font-semibold"
            } ${
              isActive
                ? isLight
                  ? "bg-[#0d1f1c] text-white shadow-sm"
                  : "bg-[#5ed29c] text-[#070b0a] shadow-sm font-bold"
                : isLight
                ? "text-[#3d5652] hover:text-[#0d1f1c] hover:bg-black/5"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <Icon className={isSm ? "h-3 w-3" : "h-3.5 w-3.5"} />
            <span className={`hidden sm:inline ${isSm ? "text-[8px]" : "text-[9px]"}`}>
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
