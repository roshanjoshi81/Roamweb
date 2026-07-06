import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const VALID_TIMERS = ["5 minutes", "30 minutes", "1 hour", "6 hours", "24 hours"];

export async function POST(request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const { data: me } = await supabase.from("users").select("id").eq("auth_user_id", user.id).single();
    if (!me) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Profile not found" } }, { status: 404 });
    }

    const { matchId } = await params;

    const { data: match } = await supabase.from("matches").select("id, initiator_id, recipient_id").eq("id", matchId).single();
    if (!match) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Match not found" } }, { status: 404 });
    }
    if (match.initiator_id !== me.id && match.recipient_id !== me.id) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a participant of this match" } }, { status: 403 });
    }

    const body = await request.json();
    const enabled = body.enabled === true;
    const timer = body.timer ?? "1 hour";

    if (enabled && !VALID_TIMERS.includes(timer)) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid vanish timer" } }, { status: 400 });
    }

    if (enabled) {
      await supabase
        .from("matches")
        .update({ vanish_mode: true, vanish_timer: timer })
        .eq("id", matchId);
    } else {
      await supabase
        .from("matches")
        .update({ vanish_mode: false, vanish_timer: null })
        .eq("id", matchId);
    }

    return NextResponse.json({ success: true, vanishMode: enabled, vanishTimer: timer });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}
