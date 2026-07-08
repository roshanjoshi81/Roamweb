"use server";

import { createClient } from "@/lib/supabase/server";
import { MAX_MESSAGES_PRE_MEETUP } from "@/lib/constants";

export async function sendMessage(matchId: string, content: string, replyToId?: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: match } = await supabase
    .from("matches")
    .select("id, status")
    .eq("id", matchId)
    .single();

  if (!match) throw new Error("Match not found");

  const { data: existingHangout } = await supabase
    .from("hangouts")
    .select("id")
    .eq("match_id", matchId)
    .maybeSingle();

  const { count } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("match_id", matchId);

  const messageCount = count ?? 0;

  if (!existingHangout && messageCount >= MAX_MESSAGES_PRE_MEETUP) {
    throw new Error("Message limit reached. Schedule a meetup to continue chatting.");
  }

  const messageNum = messageCount + 1;

  const { data, error } = await supabase
    .from("messages")
    .insert({
      match_id: matchId,
      sender_id: currentUser.id,
      content,
      message_num: messageNum,
      is_verified: false,
      reply_to_id: replyToId ?? null,
      edited_at: null,
      is_deleted: false,
      message_type: "text",
      image_url: null,
      voice_url: null,
      read_at: null,
      expires_at: null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function editMessage(messageId: string, content: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { error } = await supabase
    .from("messages")
    .update({ content, edited_at: new Date().toISOString() })
    .eq("id", messageId)
    .eq("sender_id", user.id);

  if (error) throw error;
  return { success: true };
}

export async function deleteMessage(messageId: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { error } = await supabase
    .from("messages")
    .update({ is_deleted: true, content: "" })
    .eq("id", messageId)
    .eq("sender_id", user.id);

  if (error) throw error;
  return { success: true };
}
