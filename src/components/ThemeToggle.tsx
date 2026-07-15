"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, Theme } from "@/context/ThemeContext";

interface ThemeToggleProps {
  className?: string;
}

export default function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  const options: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/40 p-1 backdrop-blur-sm [data-theme="light"]&:${
        "border-[#091c1b]/10 bg-[#f2f6f5]/80"
      } ${className}`}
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
            className={`relative flex h-7.5 items-center gap-1 rounded-full px-3 text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              isActive
                ? "bg-[#5ed29c] text-[#070b0a] font-bold shadow-sm"
                : "text-slate-400 hover:text-white [data-theme=\"light\"]&:text-[#4a625e] [data-theme=\"light\"]&:hover:text-[#091c1b]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-[9px]">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
