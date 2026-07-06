"use server";

import { createClient } from "@/lib/supabase/server";
import { calculatePoints, getCurrentWeekNumber } from "@/lib/gamification/engine";
import { getLevelForXP, getProgressToNextLevel, calculateXP } from "@/lib/gamification/levels";
import { getBadgeDefinitions, type UserBadgeStats } from "@/lib/gamification/badges";
import { type BadgeDefinition } from "@/lib/gamification/badges";

export async function awardHangoutPoints(input: {
  hangoutId: string;
  isNewPerson: boolean;
  timesMetPrevious: number;
  isNewPlace: boolean;
  durationMinutes: number;
}) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id, current_streak")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const result = calculatePoints({
    ...input,
    currentStreakWeeks: currentUser.current_streak,
  });

  if (result.totalPoints === 0) return result;

  const { data: rpcResult, error } = await supabase.rpc("award_hangout_points", {
    p_user_id: currentUser.id,
    p_hangout_id: input.hangoutId,
    p_points: result.totalPoints,
    p_who_multiplier: result.whoMultiplier,
    p_where_multiplier: result.whereMultiplier,
    p_duration_multiplier: result.durationMultiplier,
    p_streak_bonus: result.streakBonus,
    p_season_points: result.totalPoints,
  });

  if (error) throw error;

  return { ...result, rpcResult };
}

export async function getPointsHistory() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data, error } = await supabase
    .from("points_history")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return data ?? [];
}

export async function getLeaderboard() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("users")
    .select("id, first_name, season_points, total_hangouts")
    .order("season_points", { ascending: false })
    .limit(50);

  if (error) throw error;

  return (data ?? []).map((u, i) => ({
    rank: i + 1,
    userId: u.id,
    firstName: u.first_name,
    photoUrl: null,
    points: u.season_points,
    hangoutCount: u.total_hangouts,
    topSkin: null,
  }));
}

export async function getCurrentStreak() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id, current_streak, longest_streak")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: streakRow } = await supabase
    .from("streaks")
    .select("last_week")
    .eq("user_id", currentUser.id)
    .maybeSingle();

  const currentWeek = getCurrentWeekNumber();
  const lastHangoutWeek = streakRow?.last_week ?? 0;
  const atRisk = currentUser.current_streak > 0 && lastHangoutWeek > 0 && currentWeek - lastHangoutWeek >= 1;

  return {
    currentStreak: currentUser.current_streak,
    longestStreak: currentUser.longest_streak,
    weekNumber: currentWeek,
    lastHangoutWeek,
    atRisk,
  };
}

export async function submitStreak() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const currentWeek = getCurrentWeekNumber();

  const { data, error } = await supabase.rpc("increment_streak", {
    p_user_id: currentUser.id,
    p_current_week: currentWeek,
  });

  if (error) throw error;
  return data;
}

export async function getActiveQuests() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: quests, error } = await supabase
    .from("quests")
    .select("*")
    .eq("is_active", true)
    .limit(10);

  if (error) throw error;

  const { data: progress } = await supabase
    .from("quest_progress")
    .select("*")
    .eq("user_id", currentUser.id);

  return (quests ?? []).map((q) => {
    const prog = (progress ?? []).find((p) => p.quest_id === q.id);
    return {
      id: q.id,
      title: q.title,
      description: q.description,
      objectiveType: q.objective_type,
      objectiveCount: q.objective_count,
      progress: prog?.progress ?? 0,
      isComplete: prog?.is_complete ?? false,
      rewardPoints: q.reward_points,
      rewardSkin: q.reward_skin_id ?? null,
    };
  });
}

export async function advanceQuestProgress(questId: string, amount = 1) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: quest } = await supabase
    .from("quests")
    .select("id, objective_count, reward_points")
    .eq("id", questId)
    .single();

  if (!quest) throw new Error("Quest not found");

  const { data: existing } = await supabase
    .from("quest_progress")
    .select("*")
    .eq("user_id", currentUser.id)
    .eq("quest_id", questId)
    .single();

  const newProgress = (existing?.progress ?? 0) + amount;
  const isComplete = newProgress >= quest.objective_count;

  if (existing) {
    await supabase
      .from("quest_progress")
      .update({ progress: newProgress, is_complete: isComplete, completed_at: isComplete ? new Date().toISOString() : null })
      .eq("id", existing.id);
  } else {
    await supabase
      .from("quest_progress")
      .insert({
        user_id: currentUser.id,
        quest_id: questId,
        progress: newProgress,
        is_complete: isComplete,
        completed_at: isComplete ? new Date().toISOString() : null,
      });
  }

  if (isComplete) {
    const { data: userData } = await supabase
      .from("users")
      .select("season_points")
      .eq("id", currentUser.id)
      .single();

    if (userData) {
      await supabase
        .from("users")
        .update({ season_points: (userData.season_points ?? 0) + quest.reward_points })
        .eq("id", currentUser.id);

      await supabase.from("points_history").insert({
        user_id: currentUser.id,
        hangout_id: null,
        points: quest.reward_points,
        who_multiplier: 1.0,
        where_multiplier: 1.0,
        duration_multiplier: 1.0,
        streak_bonus: 0,
        season_points: quest.reward_points,
      });
    }
  }

  return { newProgress, isComplete };
}

export async function getUserLevel(xp?: number) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id, season_points")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const points = xp ?? currentUser.season_points;
  const xpValue = calculateXP(points);
  const level = getLevelForXP(xpValue);

  return {
    level,
    xp: xpValue,
    points,
    progress: getProgressToNextLevel(xpValue),
    nextLevelXP: level < 100 ? (level ** 2) * 100 : null,
    currentLevelXP: (level - 1) ** 2 * 100,
  };
}

export async function getBadges(): Promise<BadgeDefinition[]> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id, current_streak, total_hangouts, is_verified, trust_score")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const stats: UserBadgeStats = {
    currentStreak: currentUser.current_streak ?? 0,
    totalHangouts: currentUser.total_hangouts ?? 0,
    isVerified: currentUser.is_verified ?? false,
    trustScore: currentUser.trust_score ?? 0,
    photosCount: 0,
    distinctPlacesCount: Math.min(currentUser.total_hangouts ?? 0, 3),
  };

  const badges = getBadgeDefinitions(stats);
  return badges;
}

export async function getRecentRewards() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data, error } = await supabase
    .from("points_history")
    .select("id, points, who_multiplier, where_multiplier, duration_multiplier, streak_bonus, created_at")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) throw error;

  return (data ?? []).map((r) => ({
    id: r.id,
    points: r.points,
    type: "points" as const,
    description: `Earned ${r.points} points from hangout`,
    multiplierBreakdown: `${r.who_multiplier}x · ${r.where_multiplier}x · ${r.duration_multiplier}x${r.streak_bonus > 0 ? ` +${r.streak_bonus} streak` : ""}`,
    createdAt: r.created_at,
  }));
}
