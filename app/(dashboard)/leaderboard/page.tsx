"use client";

import { useState, useEffect } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { SeasonRank } from "@/components/gamification/season-rank";
import { createClient } from "@/lib/supabase/client";
import { useDemo } from "@/hooks/use-demo";
import { getLeaderboard } from "@/lib/demo";
import { getSeasonDates } from "@/lib/gamification/engine";
import { Zap, Flame, Award, Trophy } from "lucide-react";

const badgeIcons: Record<number, string> = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

interface LeaderboardEntryData {
  rank: number;
  userId: string;
  firstName: string;
  photoUrl: string | null;
  points: number;
  hangoutCount: number;
  topSkin: string | null;
  level: number;
  xp: number;
  streak: number;
  badgesCount: number;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntryData[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [seasonLabel, setSeasonLabel] = useState("Season");
  const [loading, setLoading] = useState(true);
  const { isDemoMode, currentDemoUser } = useDemo();

  useEffect(() => {
    async function load() {
      try {
        if (isDemoMode) {
          setCurrentUserId(currentDemoUser?.id ?? null);
          setEntries(getLeaderboard());
          const { name } = getSeasonDates();
          setSeasonLabel(name);
          setLoading(false);
          return;
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from("users")
          .select("id")
          .eq("auth_user_id", user.id)
          .single();

        if (profile) setCurrentUserId(profile.id);

        const { data: season } = await supabase
          .from("seasons")
          .select("name")
          .eq("is_active", true)
          .maybeSingle();

        setSeasonLabel(season?.name ?? "Season");

        const { data: raw } = await supabase
          .from("users")
          .select("id, first_name, season_points, total_hangouts, current_streak")
          .order("season_points", { ascending: false })
          .limit(50);

        if (raw) {
          const { getLevelForXP, calculateXP } = await import("@/lib/gamification/levels");
          setEntries(
            raw.map((u, i) => ({
              rank: i + 1,
              userId: u.id,
              firstName: u.first_name,
              photoUrl: null,
              points: u.season_points,
              hangoutCount: u.total_hangouts,
              topSkin: null,
              level: getLevelForXP(calculateXP(u.season_points)),
              xp: calculateXP(u.season_points),
              streak: u.current_streak,
              badgesCount: 0,
            }))
          );
        }
      } catch {
        setSeasonLabel("Season");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isDemoMode, currentDemoUser]);

  const currentEntry = entries.find((e) => e.userId === currentUserId);
  const topPoints = entries[0]?.points || 1;

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Leaderboard</h1>
        <p className="text-sm text-text-secondary">{seasonLabel}</p>
      </div>

      {currentEntry && (
        <SeasonRank
          rank={currentEntry.rank}
          points={currentEntry.points}
          topPoints={topPoints}
        />
      )}

      <div className="mt-6 space-y-2">
        {entries.length === 0 && !loading && (
          <p className="text-center text-text-secondary py-8">No one has earned points yet</p>
        )}
        {entries.map((entry) => (
          <div
            key={entry.userId}
            className={`flex items-center gap-3 rounded-lg p-3 ${
              entry.userId === currentUserId
                ? "bg-brand-50 dark:bg-brand-900/30 ring-1 ring-brand-500/30"
                : "bg-bg-secondary"
            }`}
          >
            <span className="w-8 text-center text-lg font-bold text-text-secondary tabular-nums">
              {badgeIcons[entry.rank] ?? entry.rank}
            </span>
            <Avatar size="sm" fallback={entry.firstName[0]} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-text-primary">{entry.firstName}</span>
                {entry.userId === currentUserId && (
                  <Badge variant="brand" className="text-[10px] px-1.5 py-0">You</Badge>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-text-secondary mt-0.5">
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3 text-brand-500" />
                  Lv.{entry.level}
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="h-3 w-3 text-orange-400" />
                  {entry.streak}w
                </span>
                <span className="flex items-center gap-1">
                  <Award className="h-3 w-3 text-yellow-500" />
                  {entry.badgesCount}
                </span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center gap-1 font-bold text-text-primary tabular-nums">
                <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                {entry.points.toLocaleString()}
              </div>
              <div className="text-xs text-text-tertiary">{entry.hangoutCount} hangouts</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
