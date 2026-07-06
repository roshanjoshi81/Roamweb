"use client";

import { Sparkles, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

interface Reward {
  id: string;
  points: number;
  description: string;
  createdAt: string;
}

interface RecentRewardsProps {
  rewards: Reward[];
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function RecentRewards({ rewards }: RecentRewardsProps) {
  if (rewards.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-text-tertiary">
        <Gift className="h-8 w-8" />
        <p className="text-sm">No rewards yet</p>
        <p className="text-xs">Complete hangouts to earn points!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {rewards.map((reward, index) => (
        <div
          key={reward.id}
          className={cn(
            "flex items-center gap-3 rounded-lg border border-brand-500/20 bg-brand-500/5 p-3 transition-all",
            "animate-in fade-in slide-in-from-bottom-2"
          )}
          style={{ animationDelay: `${index * 100}ms`, animationDuration: "300ms" }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/10">
            <Sparkles className="h-4 w-4 text-brand-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">
              {reward.description}
            </p>
            <p className="text-xs text-text-tertiary">{timeAgo(reward.createdAt)}</p>
          </div>
          <span className="shrink-0 font-bold text-brand-500">
            +{reward.points.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}
