import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Authentication required" } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const interests: string[] = body.interests;

    if (!Array.isArray(interests) || interests.length === 0 || interests.length > 3) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Select 1-3 interests" } },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Profile not found" } },
        { status: 404 }
      );
    }

    const { data: interestRows } = await supabase
      .from("interests")
      .select("id")
      .in("label", interests);

    if (!interestRows || interestRows.length === 0) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Invalid interests" } },
        { status: 400 }
      );
    }

    await supabase.from("user_interests").delete().eq("user_id", profile.id);
    await supabase.from("user_interests").insert(
      interestRows.map((i) => ({
        user_id: profile.id,
        interest_id: i.id,
      }))
    );

    await supabase
      .from("users")
      .update({ onboarding_step: 4 })
      .eq("id", profile.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error("interests unexpected error", { error: String(err) });
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to save interests" } },
      { status: 500 }
    );
  }
}
