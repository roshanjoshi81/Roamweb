"use client";

import { cn } from "@/lib/utils";
import { type BadgeDefinition } from "@/lib/gamification/badges";

interface BadgeDisplayProps {
  badges: BadgeDefinition[];
  showLocked?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BadgeDisplay({ badges, showLocked = true, size = "md" }: BadgeDisplayProps) {
  const visibleBadges = showLocked ? badges : badges.filter((b) => b.earned);

  const iconSize = size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl";
  const containerSize = size === "sm" ? "p-2" : size === "lg" ? "p-4" : "p-3";

  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
      {visibleBadges.map((badge) => (
        <div
          key={badge.id}
          className={cn(
            "group relative flex flex-col items-center gap-1 rounded-lg border transition-all",
            containerSize,
            badge.earned
              ? "border-brand-500/30 bg-brand-500/5"
              : "border-border-default bg-bg-secondary opacity-50"
          )}
          title={`${badge.name}: ${badge.description}`}
        >
          <span className={cn(iconSize, badge.earned ? "" : "grayscale")}>
            {badge.icon}
          </span>
          <span className={cn(
            "text-center font-medium leading-tight",
            size === "sm" ? "text-[10px]" : "text-xs",
            badge.earned ? "text-text-primary" : "text-text-tertiary"
          )}>
            {badge.name}
          </span>
          {badge.earned && badge.earnedAt && (
            <span className="text-[10px] text-text-tertiary">
              {new Date(badge.earnedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
