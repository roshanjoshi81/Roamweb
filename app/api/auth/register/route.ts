import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validations/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { validateCSRF } from "@/lib/csrf";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateCheck = checkRateLimit(`register:${ip}`, 3, 60000);

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many registration attempts. Please wait 60 seconds." } },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  const csrf = validateCSRF(request);
  if (!csrf.valid) {
    return NextResponse.json(
      { error: { code: "CSRF_REJECTED", message: "Request rejected" } },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const message = parsed.error.errors[0]?.message ?? "Invalid input";
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message } },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: { user }, error: sessionError } = await supabase.auth.getUser();

    if (sessionError || !user) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Authentication required. Please verify your phone number first." } },
        { status: 401 }
      );
    }

    // DIAGNOSTIC: trace phone value and profile existence
    console.log("[DIAG] register: user_id=", user.id, "user.phone=", user.phone, "phone_to_insert=", (user.phone || null));

    const adminClient = createAdminClient();

    const { data: existingProfile } = await adminClient
      .from("users")
      .select("id, first_name")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    console.log("[DIAG] register: existing_profile_found=", !!existingProfile, "profile_id=", existingProfile?.id);

    const firstName = parsed.data.firstName || existingProfile?.first_name || user.user_metadata?.first_name || "Friend";

    let profile: { id: string } | null;

    if (existingProfile) {
      const { data: updated, error: updateError } = await adminClient
        .from("users")
        .update({
          first_name: firstName,
          hangout_style: parsed.data.hangoutStyle,
          trust_score: 5.0,
          is_verified: true,
          onboarding_step: 5,
        })
        .eq("id", existingProfile.id)
        .select("id")
        .single();

      if (updateError) {
        logger.error("register update error", { error: updateError.message });
        return NextResponse.json(
          { error: { code: "DB_ERROR", message: "Failed to update profile." } },
          { status: 500 }
        );
      }
      profile = updated;
    } else {
      const { data: created, error: insertError } = await adminClient
        .from("users")
        .insert({
          auth_user_id: user.id,
          phone: user.phone || null,
          first_name: firstName,
          hangout_style: parsed.data.hangoutStyle,
          trust_score: 5.0,
          total_hangouts: 0,
          total_friends: 0,
          current_streak: 0,
          longest_streak: 0,
          season_points: 0,
          season_rank: null,
          is_online: false,
          is_verified: true,
          hide_profile: false,
          onboarding_step: 5,
        })
        .select("id")
        .single();

      if (insertError) {
        logger.error("register insert error", { error: insertError.message });
        return NextResponse.json(
          { error: { code: "DB_ERROR", message: "Failed to create profile." } },
          { status: 500 }
        );
      }
      profile = created;
    }

    // Replace interests
    if (parsed.data.interests.length > 0) {
      const interestsRes = await supabase
        .from("interests")
        .select("id")
        .in("label", parsed.data.interests);

      if (interestsRes.data) {
        await supabase.from("user_interests").delete().eq("user_id", profile.id);
        await supabase.from("user_interests").insert(
          interestsRes.data.map((i: { id: string }) => ({
            user_id: profile.id,
            interest_id: i.id,
          }))
        );
      }
    }

    await supabase.auth.updateUser({
      data: { registered: true, first_name: firstName },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: profile.id,
        first_name: firstName,
        hangout_style: parsed.data.hangoutStyle,
      },
    }, { status: 201 });
  } catch (err) {
    logger.error("register unexpected error", { error: String(err) });
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Registration failed. Please try again." } },
      { status: 500 }
    );
  }
}
