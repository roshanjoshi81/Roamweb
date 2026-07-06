import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const reportSchema = z.object({
  category: z.enum(["spam", "fake_profile", "harassment", "inappropriate", "scam", "no_show", "other"]),
  description: z.string().max(500).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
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

    const { userId: reportedId } = await params;
    if (me.id === reportedId) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Cannot report yourself" } }, { status: 400 });
    }

    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid report data" } }, { status: 400 });
    }

    const { data, error } = await supabase.from("user_reports").insert({
      reporter_id: me.id,
      reported_id: reportedId,
      category: parsed.data.category,
      description: parsed.data.description ?? null,
      status: "pending",
      resolved_at: null,
    }).select("id").single();

    if (error) {
      return NextResponse.json({ error: { code: "DB_ERROR", message: "Failed to submit report" } }, { status: 500 });
    }

    return NextResponse.json({ success: true, report_id: data.id });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}
