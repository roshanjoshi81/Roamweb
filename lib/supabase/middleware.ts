import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const ONBOARDING_MAP: Record<number, string> = {
  1: "/verify",
  2: "/verify",
  3: "/interests",
  4: "/style",
};

function getOnboardingRedirect(step: number): string | null {
  if (step >= 5) return null;
  return ONBOARDING_MAP[step] ?? "/verify";
}

export async function updateSession(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.next({ request });
    }

    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const isDemoMode =
      process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
      request.nextUrl.searchParams.get("demo") === "true";

    if (isDemoMode) {
      return supabaseResponse;
    }

    const authPaths = ["/login", "/register", "/verify", "/interests", "/style"];
    const protectedPaths = ["/dashboard", "/matches", "/hangouts", "/profile", "/settings", "/discover", "/leaderboard"];

    const pathname = request.nextUrl.pathname;
    const isAuthRoute = authPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));
    const isProtectedRoute = protectedPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user && isProtectedRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    if (!user) {
      return supabaseResponse;
    }

    const { data: profile } = await supabase
      .from("users")
      .select("onboarding_step")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    const step = profile?.onboarding_step ?? 1;

    if (isAuthRoute) {
      const onboardingRoute = getOnboardingRedirect(step);
      if (onboardingRoute && pathname !== onboardingRoute) {
        const url = request.nextUrl.clone();
        url.pathname = onboardingRoute;
        return NextResponse.redirect(url);
      }
      if (!onboardingRoute && (pathname === "/login" || pathname === "/register")) {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
      }
      return supabaseResponse;
    }

    if (isProtectedRoute) {
      const onboardingRoute = getOnboardingRedirect(step);
      if (onboardingRoute) {
        const url = request.nextUrl.clone();
        url.pathname = onboardingRoute;
        return NextResponse.redirect(url);
      }
    }

    return supabaseResponse;
  } catch {
    return NextResponse.next({ request });
  }
}
