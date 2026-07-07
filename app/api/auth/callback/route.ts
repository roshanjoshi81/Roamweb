import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    logger.warn("Google OAuth returned an error", { error: errorParam });
    return NextResponse.redirect(
      `${origin}/login?error=${errorParam === "access_denied" ? "google_cancelled" : "auth_failed"}`
    );
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const authCookies: Array<{ name: string; value: string; options: { httpOnly?: boolean; sameSite?: "lax" | "strict" | "none"; secure?: boolean; path?: string } }> = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          const cookie = request.headers.get("cookie") ?? "";
          return cookie.split("; ").filter(Boolean).map((c) => {
            const sep = c.indexOf("=");
            if (sep === -1) return { name: c.trim(), value: "" };
            return { name: c.slice(0, sep).trim(), value: c.slice(sep + 1).trim() };
          });
        },
        setAll(cookiesToSet) {
          for (const c of cookiesToSet) {
            authCookies.push(c as typeof authCookies[number]);
          }
        },
      },
    }
  );

  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      logger.error("Google OAuth code exchange failed", {
        error: error?.message ?? "No user returned",
      });
      return NextResponse.redirect(`${origin}/login?error=auth_failed`);
    }

    const user = data.user;

    // DIAGNOSTIC: trace phone value and profile existence
    console.log("[DIAG] callback: user_id=", user.id, "user.phone=", user.phone, "phone_to_insert=", (user.phone || null));

    const { data: profile } = await supabase
      .from("users")
      .select("id, onboarding_step")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    console.log("[DIAG] callback: existing_profile_found=", !!profile, "profile_id=", profile?.id);

    if (!profile) {
      const displayName =
        user.user_metadata?.full_name ??
        user.user_metadata?.name ??
        "Friend";
      const firstName = displayName.split(" ")[0];

      const adminClient = createAdminClient();
      const { error: insertError } = await adminClient.from("users").insert({
        auth_user_id: user.id,
        phone: user.phone || null,
        first_name: firstName,
        hangout_style: "targeted",
        trust_score: 5.0,
        total_hangouts: 0,
        total_friends: 0,
        current_streak: 0,
        longest_streak: 0,
        season_points: 0,
        season_rank: null,
        is_online: false,
        is_verified: false,
        hide_profile: false,
        onboarding_step: 2,
      });

      if (insertError) {
        logger.error("Failed to create user profile from Google OAuth", {
          error: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
          code: insertError.code,
        });
        return NextResponse.json(
          {
            message: insertError.message,
            details: insertError.details,
            hint: insertError.hint,
            code: insertError.code,
          },
          { status: 500 }
        );
      }

      const verifyUrl = new URL("/verify", origin);
      const response = NextResponse.redirect(verifyUrl);
      for (const c of authCookies) {
        response.cookies.set(c.name, c.value, c.options);
      }
      return response;
    }

    const onboardingSteps: Record<number, string> = {
      1: "/verify",
      2: "/verify",
      3: "/interests",
      4: "/style",
    };

    const redirectPath =
      profile.onboarding_step < 5
        ? onboardingSteps[profile.onboarding_step] ?? "/dashboard"
        : "/dashboard";

    const redirectUrl = new URL(redirectPath, origin);
    const response = NextResponse.redirect(redirectUrl);
    for (const c of authCookies) {
      response.cookies.set(c.name, c.value, c.options);
    }
    return response;
  } catch (err) {
    logger.error("Google OAuth callback unexpected error", {
      error: String(err),
    });
    return NextResponse.redirect(`${origin}/login?error=unexpected`);
  }
}
