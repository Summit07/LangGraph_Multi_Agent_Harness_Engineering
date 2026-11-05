"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md" />
    );
  }

  const cycleTheme = () => {
    if (theme === "system") {
      setTheme("light");
    } else if (theme === "light") {
      setTheme("dark");
    } else {
      setTheme("system");
    }
  };

  return (
    <button
      onClick={cycleTheme}
      title={`Current theme: ${theme} (Click to toggle)`}
      aria-label="Toggle theme"
      className="group relative flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-indigo-500/50 hover:shadow-indigo-500/10 hover:scale-105 active:scale-95"
    >
      {theme === "system" ? (
        <Monitor className="w-4 h-4 text-slate-600 dark:text-slate-400 group-hover:text-indigo-500 transition-colors" />
      ) : resolvedTheme === "dark" ? (
        <Moon className="w-4 h-4 text-amber-400 group-hover:text-amber-300 transition-colors" />
      ) : (
        <Sun className="w-4 h-4 text-amber-500 group-hover:text-amber-600 transition-colors" />
      )}
    </button>
  );
}

