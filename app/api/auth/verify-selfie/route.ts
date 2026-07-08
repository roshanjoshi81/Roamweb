import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { validateCSRF } from "@/lib/csrf";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  const rateCheck = checkRateLimit(`selfie:${ip}`, 3, 60000);

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many uploads. Please wait 60 seconds." } },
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
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please verify your phone number first." } },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("selfie") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "No selfie image provided." } },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "File too large. Maximum 5MB." } },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Only image files are allowed." } },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop() ?? "jpg";
    const filePath = `${user.id}/selfie.${ext}`;

    const adminClient = createAdminClient();

    await adminClient.storage.from("selfies").remove([filePath]);

    const { error: uploadError } = await adminClient.storage
      .from("selfies")
      .upload(filePath, file);

    if (uploadError) {
      logger.error("selfie upload failed", { error: uploadError.message });
      return NextResponse.json(
        { error: { code: "UPLOAD_ERROR", message: "Failed to upload selfie. Please try again." } },
        { status: 500 }
      );
    }

    const { data: { publicUrl } } = adminClient.storage
      .from("selfies")
      .getPublicUrl(filePath);

    const { data: existingProfile } = await adminClient
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    let profileId: string;

    if (existingProfile) {
      profileId = existingProfile.id;
      const { error: updateError } = await adminClient
        .from("users")
        .update({ is_verified: true, onboarding_step: 3 })
        .eq("id", existingProfile.id);

      if (updateError) {
        logger.error("profile update failed", { error: updateError.message });
      }
    } else {
      const { data: newProfile, error: createError } = await adminClient
        .from("users")
        .insert({
          auth_user_id: user.id,
          phone: user.phone || null,
          first_name: user.user_metadata?.first_name ?? "Friend",
          hangout_style: "targeted",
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
          onboarding_step: 3,
        })
        .select("id")
        .single();

      if (createError) {
        logger.error("profile creation failed", { error: createError.message });
        return NextResponse.json(
          { error: { code: "DB_ERROR", message: "Failed to create profile." } },
          { status: 500 }
        );
      }
      profileId = newProfile.id;
    }

    const { error: photoError } = await adminClient.from("user_photos").upsert({
      user_id: profileId,
      photo_url: publicUrl,
      is_primary: true,
      sort_order: 0,
    });

    if (photoError) {
      logger.error("user_photos upsert failed", { error: photoError.message });
    }

    await supabase.auth.updateUser({
      data: { verified: true, onboarding_step: 3 },
    });

    return NextResponse.json({ success: true, selfieUrl: publicUrl });
  } catch (err) {
    logger.error("verify-selfie unexpected error", { error: String(err) });
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } },
      { status: 500 }
    );
  }
}
