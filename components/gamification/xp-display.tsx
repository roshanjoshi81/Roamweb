"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLevelForXP, getProgressToNextLevel, getNextLevelXPRequirement, calculateXP } from "@/lib/gamification/levels";

interface XPDisplayProps {
  points?: number;
  xp?: number;
  size?: "sm" | "md" | "lg";
}

export function XPDisplay({ points, xp, size = "md" }: XPDisplayProps) {
  const xpValue = xp ?? (points !== undefined ? calculateXP(points) : 0);
  const level = getLevelForXP(xpValue);
  const progress = getProgressToNextLevel(xpValue);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedProgress(progress), 100);
    return () => clearTimeout(timer);
  }, [progress]);

  const isMaxLevel = level >= 100;

  return (
    <div className={cn(size === "sm" ? "space-y-1" : "space-y-2")}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "rounded-full bg-brand-500/10 p-1.5",
            size === "sm" ? "p-1" : "p-1.5"
          )}>
            <Zap className={cn(
              "text-brand-500",
              size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"
            )} />
          </div>
          <div>
            <span className={cn(
              "font-bold text-text-primary",
              size === "sm" ? "text-sm" : "text-lg"
            )}>
              Level {level}
            </span>
            <span className={cn(
              "text-text-tertiary ml-2",
              size === "sm" ? "text-xs" : "text-sm"
            )}>
              {xpValue.toLocaleString()} XP
            </span>
          </div>
        </div>
        {!isMaxLevel && (
          <span className={cn("text-text-tertiary", size === "sm" ? "text-xs" : "text-sm")}>
            {getNextLevelXPRequirement(level).toLocaleString()} XP needed
          </span>
        )}
      </div>
      <div className="h-2 rounded-full bg-bg-tertiary overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-500 transition-all duration-1000 ease-out"
          style={{ width: `${animatedProgress}%` }}
        />
      </div>
      {!isMaxLevel && (
        <p className="text-xs text-text-tertiary">
          {progress}% to Level {level + 1}
        </p>
      )}
      {isMaxLevel && (
        <p className="text-xs text-yellow-500 font-semibold">Max Level Reached!</p>
      )}
    </div>
  );
}
