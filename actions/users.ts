"use server";

import { createClient } from "@/lib/supabase/server";

export async function getNearbyUsers() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data: currentUser } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", user.id)
    .single();

  if (!currentUser) throw new Error("Profile not found");

  const { data: rawUsers, error } = await supabase
    .from("users")
    .select(`
      id, first_name, is_online, trust_score, total_hangouts,
      user_photos(photo_url, is_primary),
      user_interests(interests(id, label, icon, category))
    `)
    .neq("id", currentUser.id)
    .eq("is_online", true)
    .order("trust_score", { ascending: false })
    .limit(50);

  if (error) throw error;

  return (rawUsers ?? []).map((u) => ({
    id: u.id,
    firstName: u.first_name,
    photos: (u.user_photos ?? []).map((p: { photo_url: string }) => p.photo_url),
    interests: (u.user_interests ?? [])
      .map((ui: { interests: { id: string; label: string; icon: string; category: string } | null }) => ui.interests)
      .filter(Boolean),
    distanceMeters: 0,
    distanceLabel: "Nearby",
    isOnline: u.is_online,
    trustScore: u.trust_score,
    hangoutCount: u.total_hangouts,
  }));
}

export async function getUserProfile(userId: string) {
  const supabase = await createClient();

  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) throw new Error("Authentication required");

  const { data: user, error } = await supabase
    .from("users")
    .select(`
      id, first_name, username, bio, age, occupation, university, availability,
      trust_score, total_hangouts, total_friends, is_online, is_verified, hide_profile,
      user_photos(photo_url, is_primary),
      user_interests(interests(id, label, icon, category))
    `)
    .eq("id", userId)
    .single();

  if (error) throw error;
  return user;
}

export async function getCurrentUserProfile() {
  const supabase = await createClient();

  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) throw new Error("Authentication required");

  const { data: profile, error } = await supabase
    .from("users")
    .select(`
      *,
      user_photos(photo_url, is_primary, sort_order),
      user_interests(interests(id, label, icon, category))
    `)
    .eq("auth_user_id", authUser.id)
    .single();

  if (error) throw error;
  return profile;
}

export async function getUserPresence(userId: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required");

  const { data, error } = await supabase
    .from("users")
    .select("id, is_online, updated_at")
    .eq("id", userId)
    .single();

  if (error) throw error;

  const inactiveMinutes = (Date.now() - new Date(data.updated_at).getTime()) / 60_000;
  const status = data.is_online
    ? inactiveMinutes > 2 ? "away" as const : "online" as const
    : "offline" as const;

  return { userId: data.id, status, isOnline: data.is_online };
}
