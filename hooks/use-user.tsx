"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@/types";

interface UserContextValue {
  user: Pick<User, "id" | "firstName" | "hangoutStyle" | "trustScore" | "totalHangouts" | "totalFriends" | "currentStreak" | "longestStreak" | "seasonPoints" | "seasonRank" | "isOnline" | "photos" | "interests"> | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  loading: true,
  refresh: async () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserContextValue["user"]>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setUser(null);
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select(`
          id, first_name, hangout_style, trust_score, total_hangouts,
          total_friends, current_streak, longest_streak, season_points,
          season_rank, is_online,
          user_photos(photo_url, is_primary),
          user_interests(interests(id, label, icon, category))
        `)
        .eq("auth_user_id", session.user.id)
        .single();

      if (profile) {
        const rawPhotos = profile.user_photos as Array<{ photo_url: string; is_primary: boolean }> | undefined;
        const primaryPhoto = (rawPhotos ?? []).find((p) => p.is_primary);
        const photos = primaryPhoto ? [primaryPhoto.photo_url] : [];
        const rawInterests = profile.user_interests as Array<{ interests: { id: string; label: string; icon: string; category: string } | null }> | undefined;
        const interests = (rawInterests ?? [])
          .map((ui) => ui.interests)
          .filter((i): i is { id: string; label: string; icon: string; category: string } => i !== null);

        setUser({
          id: profile.id,
          firstName: profile.first_name,
          hangoutStyle: profile.hangout_style,
          trustScore: profile.trust_score,
          totalHangouts: profile.total_hangouts,
          totalFriends: profile.total_friends,
          currentStreak: profile.current_streak,
          longestStreak: profile.longest_streak,
          seasonPoints: profile.season_points,
          seasonRank: profile.season_rank,
          isOnline: profile.is_online,
          photos,
          interests,
        });
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => fetchUser());
  }, [fetchUser]);

  return (
    <UserContext.Provider value={{ user, loading, refresh: fetchUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
