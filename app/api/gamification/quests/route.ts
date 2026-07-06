import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import { getCurrentWeekNumber } from "@/lib/gamification/engine";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const { data: currentUser } = await supabase
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .single();

    if (!currentUser) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Profile not found" } }, { status: 404 });
    }

    const currentWeek = getCurrentWeekNumber();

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

    return NextResponse.json({
      week: currentWeek,
      quests: (quests ?? []).map((q) => {
        const prog = (progress ?? []).find((p) => p.quest_id === q.id);
        return {
          id: q.id,
          title: q.title,
          description: q.description,
          objective_type: q.objective_type,
          objective_count: q.objective_count,
          progress: prog?.progress ?? 0,
          is_complete: prog?.is_complete ?? false,
          reward_points: q.reward_points,
          reward_skin: q.reward_skin_id ?? null,
        };
      }),
    });
  } catch (err) {
    logger.error("GET /api/gamification/quests error", { error: String(err) });
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch quests" } }, { status: 500 });
  }
}
