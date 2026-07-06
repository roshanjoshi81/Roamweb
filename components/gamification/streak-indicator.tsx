"use client";

import { Flame, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakIndicatorProps {
  currentStreak: number;
  longestStreak: number;
  atRisk?: boolean;
  size?: "sm" | "md" | "lg";
}

export function StreakIndicator({
  currentStreak,
  longestStreak,
  atRisk = false,
  size = "md",
}: StreakIndicatorProps) {
  const sizeClasses = {
    sm: "text-xs gap-1",
    md: "text-sm gap-1.5",
    lg: "text-base gap-2",
  };

  const iconSizes = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  return (
    <div className={cn("inline-flex items-center", sizeClasses[size])}>
      {atRisk ? (
        <AlertTriangle className={cn(iconSizes[size], "text-warning")} />
      ) : (
        <Flame
          className={cn(
            iconSizes[size],
            currentStreak >= 12
              ? "text-purple-500"
              : currentStreak >= 8
              ? "text-amber-500"
              : currentStreak >= 4
              ? "text-orange-500"
              : "text-text-tertiary"
          )}
        />
      )}
      <span
        className={cn(
          "font-bold",
          atRisk
            ? "text-warning"
            : currentStreak >= 12
            ? "text-purple-500"
            : currentStreak >= 8
            ? "text-amber-500"
            : currentStreak >= 4
            ? "text-orange-500"
            : "text-text-primary"
        )}
      >
        {currentStreak}
      </span>
      <span className="text-text-tertiary">week streak</span>
      {longestStreak > currentStreak && (
        <span className="text-text-tertiary">(best: {longestStreak})</span>
      )}
    </div>
  );
}
