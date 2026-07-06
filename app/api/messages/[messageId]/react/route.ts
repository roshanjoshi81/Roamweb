import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const reactionSchema = z.object({
  emoji: z.string().min(1).max(10),
});

export async function POST(request: Request, { params }: { params: Promise<{ messageId: string }> }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    }

    const { data: me } = await supabase.from("users").select("id").eq("auth_user_id", user.id).single();
    if (!me) {
      return NextResponse.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
    }

    const { messageId } = await params;

    const { data: message } = await supabase.from("messages").select("id, match_id").eq("id", messageId).single();
    if (!message) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Message not found" } }, { status: 404 });
    }
    const { data: match } = await supabase.from("matches").select("id, initiator_id, recipient_id").eq("id", message.match_id).single();
    if (!match || (match.initiator_id !== me.id && match.recipient_id !== me.id)) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a participant of this conversation" } }, { status: 403 });
    }

    const body = await request.json();
    const parsed = reactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid emoji" } }, { status: 400 });
    }

    const { data: existing } = await supabase
      .from("message_reactions")
      .select("id")
      .eq("message_id", messageId)
      .eq("user_id", me.id)
      .eq("emoji", parsed.data.emoji)
      .maybeSingle();

    if (existing) {
      await supabase.from("message_reactions").delete().eq("id", existing.id);
      return NextResponse.json({ reacted: false });
    }

    await supabase.from("message_reactions").insert({
      message_id: messageId,
      user_id: me.id,
      emoji: parsed.data.emoji,
    });

    return NextResponse.json({ reacted: true });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR" } }, { status: 500 });
  }
}
