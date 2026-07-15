"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, Theme } from "@/context/ThemeContext";

interface ThemeToggleProps {
  className?: string;
  size?: "sm" | "md";
}

export default function ThemeToggle({ className = "", size = "md" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  const options: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  const isSm = size === "sm";

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/40 backdrop-blur-sm [data-theme="light"]&:${
        "border-[#091c1b]/10 bg-[#f2f6f5]/80"
      } ${isSm ? "p-0.5 gap-1" : "p-1 gap-1.5"} ${className}`}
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
            className={`relative flex items-center gap-1 rounded-full uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              isSm ? "h-6 px-2 text-[10px]" : "h-7.5 px-3 text-xs font-semibold"
            } ${
              isActive
                ? "bg-[#5ed29c] text-[#070b0a] font-bold shadow-sm"
                : "text-slate-400 hover:text-white [data-theme=\"light\"]&:text-[#4a625e] [data-theme=\"light\"]&:hover:text-[#091c1b]"
            }`}
          >
            <Icon className={isSm ? "h-3 w-3" : "h-3.5 w-3.5"} />
            <span className={`hidden sm:inline ${isSm ? "text-[8px]" : "text-[9px]"}`}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
