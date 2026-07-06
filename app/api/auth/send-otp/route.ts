import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { phoneSchema } from "@/lib/validations/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { validateCSRF } from "@/lib/csrf";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateCheck = checkRateLimit(`otp:${ip}`, 5, 60000);

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many requests. Please wait 60 seconds." } },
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
    const parsed = phoneSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Invalid phone number. Use format +977XXXXXXXXXX" } },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({
      phone: parsed.data.phone,
    });

    if (error) {
      logger.error("send-otp error", { error: error.message });
      return NextResponse.json(
        { error: { code: "AUTH_ERROR", message: "Failed to send verification code. Please try again." } },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "OTP sent" });
  } catch (err) {
    logger.error("send-otp unexpected error", { error: String(err) });
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } },
      { status: 500 }
    );
  }
}
