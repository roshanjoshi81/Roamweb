import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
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

    const { userId: blockedId } = await params;
    if (me.id === blockedId) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Cannot block yourself" } }, { status: 400 });
    }

    const { error } = await supabase.from("blocked_users").insert({
      blocker_id: me.id,
      blocked_id: blockedId,
    });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ success: true, message: "User already blocked" });
      }
      return NextResponse.json({ error: { code: "DB_ERROR", message: "Failed to block user" } }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "User blocked" });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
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

    const { userId: blockedId } = await params;
    await supabase.from("blocked_users").delete().eq("blocker_id", me.id).eq("blocked_id", blockedId);

    return NextResponse.json({ success: true, message: "User unblocked" });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}
