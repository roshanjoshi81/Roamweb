import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  description: string;
  link: string;
  read: boolean;
  created_at: string;
}

const NOTIFICATION_ICONS: Record<string, string> = {
  new_match: "🤝",
  new_message: "💬",
  quest_complete: "🎯",
  streak_reminder: "🔥",
  badge_earned: "🏆",
  meetup_reminder: "📅",
};

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ notifications: [] });
    }

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(20);

    const notifications = ((data ?? []) as unknown as NotificationRow[]).map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      description: n.description,
      icon: NOTIFICATION_ICONS[n.type] ?? "🔔",
      link: n.link,
      read: n.read,
      createdAt: n.created_at,
    }));

    return NextResponse.json({ notifications });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "User not found" } }, { status: 404 });
    }

    const body = await request.json();
    const { notificationId } = body;

    if (notificationId) {
      await supabase
        .from("notifications")
        .update({ read: true } as never)
        .eq("id", notificationId as never)
        .eq("user_id", profile.id);
    } else {
      await supabase
        .from("notifications")
        .update({ read: true } as never)
        .eq("user_id", profile.id);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}
