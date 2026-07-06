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
      .select("id, current_streak, longest_streak")
      .eq("auth_user_id", user.id)
      .single();

    if (!currentUser) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Profile not found" } }, { status: 404 });
    }

    const { data: streakRow } = await supabase
      .from("streaks")
      .select("last_week")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    const currentWeek = getCurrentWeekNumber();
    const lastHangoutWeek = streakRow?.last_week ?? 0;
    const atRisk = currentUser.current_streak > 0 && lastHangoutWeek > 0 && currentWeek - lastHangoutWeek >= 1;

    return NextResponse.json({
      current_streak: currentUser.current_streak,
      longest_streak: currentUser.longest_streak,
      week_number: currentWeek,
      last_hangout_week: lastHangoutWeek,
      at_risk: atRisk,
    });
  } catch (err) {
    logger.error("GET /api/gamification/streaks error", { error: String(err) });
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch streak" } }, { status: 500 });
  }
}
