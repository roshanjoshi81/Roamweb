"use client";

import { Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getSeasonDates } from "@/lib/gamification/engine";

interface SeasonRankProps {
  rank: number | null;
  points: number;
  topPoints: number;
}

export function SeasonRank({ rank, points, topPoints }: SeasonRankProps) {
  const season = getSeasonDates();
  const daysLeft = Math.max(0, Math.ceil((season.end.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <span className="font-semibold text-text-primary">{season.name}</span>
          </div>
          <span className="font-bold text-text-primary">#{rank ?? "—"}</span>
        </div>
        <div className="h-2 rounded-full bg-bg-tertiary overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-500"
            style={{ width: `${topPoints > 0 ? (points / topPoints) * 100 : 0}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-text-tertiary">
          {points.toLocaleString()} points &middot; {daysLeft} days remaining
        </p>
      </CardContent>
    </Card>
  );
}
