import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { validateCSRF } from "@/lib/csrf";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  logger.info("[AUDIT] verify-selfie POST started", { ip });

  const rateCheck = checkRateLimit(`selfie:${ip}`, 3, 60000);
  logger.info("[AUDIT] rate check", { allowed: rateCheck.allowed, remaining: rateCheck.remaining });

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many uploads. Please wait 60 seconds." } },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  const csrf = validateCSRF(request);
  logger.info("[AUDIT] CSRF check", { valid: csrf.valid, reason: csrf.reason });

  if (!csrf.valid) {
    return NextResponse.json(
      { error: { code: "CSRF_REJECTED", message: "Request rejected" } },
      { status: 403 }
    );
  }

  try {
    const supabase = await createClient();
    logger.info("[AUDIT] createClient done");

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    logger.info("[AUDIT] auth check", { hasUser: !!user, authError: authError?.message });

    if (authError || !user) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Please verify your phone number first." } },
        { status: 401 }
      );
    }

    // DIAGNOSTIC: trace phone value
    console.log("[DIAG] verify-selfie: user_id=", user.id, "user.phone=", user.phone, "phone_to_insert=", (user.phone || null));

    const formData = await request.formData();
    const file = formData.get("selfie") as File | null;
    logger.info("[AUDIT] formData parsed", { hasFile: !!file, fileName: file?.name, fileSize: file?.size, fileType: file?.type });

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
    logger.info("[AUDIT] storage path", { filePath, userId: user.id });

    const adminClient = (await import("@/lib/supabase/server")).createAdminClient();
    logger.info("[AUDIT] adminClient created");

    logger.info("[AUDIT] removing old selfie");
    await adminClient.storage.from("selfies").remove([filePath]);
    logger.info("[AUDIT] remove done (or file did not exist)");

    logger.info("[AUDIT] uploading selfie");
    const { error: uploadError } = await adminClient.storage
      .from("selfies")
      .upload(filePath, file);

    if (uploadError) {
      logger.error("[AUDIT] selfie upload FAILED", { error: uploadError.message });
      return NextResponse.json(
        { error: { code: "UPLOAD_ERROR", message: "Failed to upload selfie. Please try again." } },
        { status: 500 }
      );
    }
    logger.info("[AUDIT] selfie upload SUCCEEDED");

    const { data: { publicUrl } } = adminClient.storage
      .from("selfies")
      .getPublicUrl(filePath);
    logger.info("[AUDIT] publicUrl generated", { publicUrl });

    logger.info("[AUDIT] checking existing profile");
    const { data: existingProfile } = await adminClient
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    logger.info("[AUDIT] existing profile", { exists: !!existingProfile, profileId: existingProfile?.id });

    console.log("[DIAG] verify-selfie: existing_profile_found=", !!existingProfile, "profile_id=", existingProfile?.id);

    let profileId: string;

    if (existingProfile) {
      profileId = existingProfile.id;
      logger.info("[AUDIT] updating existing profile");
      const { error: updateError } = await adminClient
        .from("users")
        .update({ is_verified: true, onboarding_step: 3 })
        .eq("id", existingProfile.id);
      logger.info("[AUDIT] profile update result", { error: updateError?.message });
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
      logger.info("[AUDIT] profile creation result", { created: !!newProfile, error: createError?.message });

      if (createError) {
        logger.error("[AUDIT] profile creation FAILED", { error: createError.message });
        return NextResponse.json(
          { error: { code: "DB_ERROR", message: "Failed to create profile." } },
          { status: 500 }
        );
      }
      profileId = newProfile.id;
    }

    logger.info("[AUDIT] upserting user_photos");
    const { error: photoError } = await adminClient.from("user_photos").upsert({
      user_id: profileId,
      photo_url: publicUrl,
      is_primary: true,
      sort_order: 0,
    });

    if (photoError) {
      logger.error("[AUDIT] user_photos upsert FAILED", { error: photoError.message });
    } else {
      logger.info("[AUDIT] user_photos upsert SUCCEEDED");
    }

    logger.info("[AUDIT] updating auth user metadata");
    const { error: metaError } = await supabase.auth.updateUser({
      data: { verified: true, onboarding_step: 3 },
    });
    logger.info("[AUDIT] auth metadata update", { error: metaError?.message });

    logger.info("[AUDIT] verify-selfie COMPLETE - returning success");
    return NextResponse.json({ success: true, selfieUrl: publicUrl });
  } catch (err) {
    logger.error("[AUDIT] verify-selfie UNEXPECTED ERROR", { error: String(err) });
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } },
      { status: 500 }
    );
  }
}
