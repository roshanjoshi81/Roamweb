"use client";

import { Sparkles } from "lucide-react";

interface PointsDisplayProps {
  points: number;
  whoMultiplier?: number;
  whereMultiplier?: number;
  durationMultiplier?: number;
  streakBonus?: number;
  showBreakdown?: boolean;
}

export function PointsDisplay({
  points,
  whoMultiplier,
  whereMultiplier,
  durationMultiplier,
  streakBonus,
  showBreakdown = false,
}: PointsDisplayProps) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-3 py-1 text-sm font-semibold text-brand-500">
      <Sparkles className="h-3.5 w-3.5" />
      <span>+{points.toLocaleString()}</span>
      {showBreakdown && (whoMultiplier || whereMultiplier || durationMultiplier) && (
        <span className="text-xs text-text-tertiary ml-1">
          ({whoMultiplier}x who &middot; {whereMultiplier}x where &middot; {durationMultiplier}x how
          {streakBonus ? ` +${streakBonus} streak` : ""})
        </span>
      )}
    </div>
  );
}
