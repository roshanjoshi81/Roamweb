import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const adminClient = createAdminClient();
    const { error: deleteError } = await adminClient.from("users").delete().eq("auth_user_id", user.id);
    if (deleteError) {
      return NextResponse.json({ error: { code: "DB_ERROR", message: "Failed to delete account" } }, { status: 500 });
    }

    const { error: adminDeleteError } = await adminClient.auth.admin.deleteUser(user.id);
    if (adminDeleteError) {
      return NextResponse.json({ error: { code: "AUTH_ERROR", message: "Failed to delete auth user" } }, { status: 500 });
    }

    await supabase.auth.signOut();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}
