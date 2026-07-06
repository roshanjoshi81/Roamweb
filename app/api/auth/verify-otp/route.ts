import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { otpSchema } from "@/lib/validations/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { validateCSRF } from "@/lib/csrf";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateCheck = checkRateLimit(`verify:${ip}`, 10, 60000);

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many attempts. Please wait 60 seconds." } },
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
    const parsed = otpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Invalid code. Must be 6 digits." } },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      phone: parsed.data.phone,
      token: parsed.data.code,
      type: "sms",
    });

    if (error) {
      logger.error("verify-otp error", { error: error?.message });
      return NextResponse.json(
        { error: { code: "AUTH_ERROR", message: "Invalid or expired code. Please request a new one." } },
        { status: 401 }
      );
    }

    const isNewUser = !data.user?.user_metadata?.registered;

    return NextResponse.json({
      success: true,
      session: data.session,
      is_new_user: isNewUser,
    });
  } catch (err) {
    logger.error("verify-otp unexpected error", { error: String(err) });
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } },
      { status: 500 }
    );
  }
}
