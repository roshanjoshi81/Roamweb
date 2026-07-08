"use server";

import { createClient } from "@/lib/supabase/server";
import { MAX_MESSAGES_PRE_MEETUP } from "@/lib/constants";

export async function getMyMatches() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: matches, error } = await supabase
    .from("matches")
    .select(`
      id, initiator_id, recipient_id, mode, status, created_at,
      messages(content, created_at, sender_id)
    `)
    .or(`initiator_id.eq.${currentUser.id},recipient_id.eq.${currentUser.id}`)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) throw error;

  return (matches ?? []).map((m) => {
    const otherUserId = m.initiator_id === currentUser.id ? m.recipient_id : m.initiator_id;
    const lastMessage = (m.messages ?? []).length > 0
      ? (m.messages as Array<{ content: string }>)[(m.messages as Array<unknown>).length - 1]?.content ?? null
      : null;
    const unread = (m.messages ?? []).some(
      (msg: { sender_id: string }) => msg.sender_id !== currentUser.id
    );

    return {
      id: m.id,
      otherUserId,
      mode: m.mode,
      status: m.status,
      lastMessage,
      unread,
      createdAt: m.created_at,
    };
  });
}

export async function getMatchMessages(matchId: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: match, error: matchError } = await supabase
    .from("matches")
    .select("id, initiator_id, recipient_id")
    .eq("id", matchId)
    .or(`initiator_id.eq.${currentUser.id},recipient_id.eq.${currentUser.id}`)
    .single();

  if (matchError || !match) throw new Error("Match not found");

  const { data: messages, error } = await supabase
    .from("messages")
    .select("*")
    .eq("match_id", matchId)
    .order("created_at", { ascending: true })
    .limit(50);

  if (error) throw error;
  return messages ?? [];
}

export async function sendMessage(matchId: string, content: string) {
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

  const { count } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("match_id", matchId);

  const messageCount = count ?? 0;
  if (messageCount >= MAX_MESSAGES_PRE_MEETUP) {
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
      reply_to_id: null,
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

export async function createMatch(recipientId: string, mode: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data, error } = await supabase
    .from("matches")
    .insert({
      initiator_id: currentUser.id,
      recipient_id: recipientId,
      mode,
      status: "pending",
      timeout_at: null,
      vanish_mode: false,
      vanish_timer: null,
      chat_theme: "default",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function suggestMeetup(matchId: string) {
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
    .select("id, initiator_id, recipient_id")
    .eq("id", matchId)
    .single();

  if (!match) throw new Error("Match not found");
  if (match.initiator_id !== currentUser.id && match.recipient_id !== currentUser.id) {
    throw new Error("Not a participant of this match");
  }

  const { data: existingHangout } = await supabase
    .from("hangouts")
    .select("id")
    .eq("match_id", matchId)
    .maybeSingle();

  if (existingHangout) return existingHangout;

  const { data, error } = await supabase
    .from("hangouts")
    .insert({
      match_id: matchId,
      scheduled_at: new Date(Date.now() + 3600000).toISOString(),
      status: "scheduled",
      place_id: null,
      verified_at: null,
      duration_minutes: null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
