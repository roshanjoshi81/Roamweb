import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { theme, language, privacy, notifications } = body;

    const adminClient = createAdminClient();

    if (typeof theme === "string" && ["light", "dark", "system"].includes(theme)) {
      const { error: updateError } = await adminClient
        .from("users")
        .update({ theme } as never)
        .eq("auth_user_id", user.id);

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
    }

    const metadata: Record<string, unknown> = {};
    if (typeof language === "string") metadata.language = language;
    if (privacy && typeof privacy === "object") metadata.privacy = JSON.stringify(privacy);
    if (notifications && typeof notifications === "object") metadata.notifications = JSON.stringify(notifications);

    if (Object.keys(metadata).length > 0) {
      const { error: metaError } = await supabase.auth.updateUser({
        data: metadata,
      });

      if (metaError) {
        return NextResponse.json({ error: metaError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
