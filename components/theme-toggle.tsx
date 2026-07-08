"use client";

import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import type { ReactNode } from "react";

type ThemeOption = "system" | "light" | "dark";

export function ThemeToggle() {
  const { theme, setTheme, mounted } = useTheme();

  const cycleTheme = () => {
    const order: ThemeOption[] = ["system", "light", "dark"];
    const idx = order.indexOf(theme as ThemeOption);
    const next = idx === -1 ? "system" : order[(idx + 1) % 3];
    setTheme(next as ThemeOption);
  };

  const icons: Record<ThemeOption, ReactNode> = {
    system: <Monitor className="h-4 w-4" />,
    light: <Sun className="h-4 w-4" />,
    dark: <Moon className="h-4 w-4" />,
  };

  if (!mounted) {
    return (
      <button
        className="rounded-lg p-2 text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
        aria-label="Theme"
        disabled
      >
        <Monitor className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      onClick={cycleTheme}
      className="rounded-lg p-2 text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
      aria-label={`Theme: ${theme}. Click to change.`}
      title={`Theme: ${theme}`}
    >
      {icons[theme as ThemeOption]}
    </button>
  );
}
