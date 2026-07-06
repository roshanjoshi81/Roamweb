import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const checks: Record<string, string> = {};
  let healthy = true;

  // Check environment variables
  const hasSupabaseUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
  const hasAnonKey = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasServiceKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;

  checks.env = hasSupabaseUrl && hasAnonKey && hasServiceKey ? "ok" : "missing vars";

  if (checks.env !== "ok") healthy = false;

  // Check Supabase connection
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("users").select("id").limit(1);
    checks.database = error ? `error: ${error.message}` : "ok";
    if (error) healthy = false;
  } catch (err) {
    checks.database = `error: ${err instanceof Error ? err.message : "unknown"}`;
    healthy = false;
  }

  const status = healthy ? "ok" : "degraded";
  const httpStatus = healthy ? 200 : 503;

  return NextResponse.json(
    {
      status,
      app: "Roam",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      checks,
    },
    { status: httpStatus }
  );
}
