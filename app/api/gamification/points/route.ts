import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const { data: currentUser } = await supabase
      .from("users")
      .select("id, season_points")
      .eq("auth_user_id", user.id)
      .single();

    if (!currentUser) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Profile not found" } }, { status: 404 });
    }

    const { data: history, error } = await supabase
      .from("points_history")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;

    return NextResponse.json({
      total_points: currentUser.season_points,
      season_points: currentUser.season_points,
      history: (history ?? []).map((h) => ({
        id: h.id,
        points: h.points,
        who_multiplier: h.who_multiplier,
        where_multiplier: h.where_multiplier,
        duration_multiplier: h.duration_multiplier,
        streak_bonus: h.streak_bonus,
        created_at: h.created_at,
      })),
    });
  } catch (err) {
    logger.error("GET /api/gamification/points error", { error: String(err) });
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch points" } }, { status: 500 });
  }
}
