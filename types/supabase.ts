export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          auth_user_id: string;
          phone: string | null;
          username: string | null;
          first_name: string;
          hangout_style: "targeted" | "open" | "broadcast";
          trust_score: number;
          total_hangouts: number;
          total_friends: number;
          current_streak: number;
          longest_streak: number;
          season_points: number;
          season_rank: number | null;
          is_online: boolean;
          is_verified: boolean;
          hide_profile: boolean;
          onboarding_step: number;
          bio: string | null;
          age: number | null;
          occupation: string | null;
          university: string | null;
          availability: string | null;
          created_at: string;
          theme: string | null;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["users"]["Row"], "id" | "created_at" | "updated_at" | "username" | "theme" | "hide_profile" | "bio" | "age" | "occupation" | "university" | "availability"> & { username?: string | null; theme?: string | null; hide_profile?: boolean; bio?: string | null; age?: number | null; occupation?: string | null; university?: string | null; availability?: string | null };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "users_auth_user_id_fkey"; columns: ["auth_user_id"]; referencedRelation: "auth.users"; referencedColumns: ["id"] }
        ];
      };
      interests: {
        Row: { id: string; label: string; icon: string; category: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["interests"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["interests"]["Insert"]>;
        Relationships: [];
      };
      user_interests: {
        Row: { id: string; user_id: string; interest_id: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["user_interests"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["user_interests"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "user_interests_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "user_interests_interest_id_fkey"; columns: ["interest_id"]; referencedRelation: "interests"; referencedColumns: ["id"] }
        ];
      };
      user_photos: {
        Row: { id: string; user_id: string; photo_url: string; is_primary: boolean; sort_order: number; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["user_photos"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["user_photos"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "user_photos_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      matches: {
        Row: { id: string; initiator_id: string; recipient_id: string; mode: string; status: string; timeout_at: string | null; vanish_mode: boolean; vanish_timer: string | null; chat_theme: string; created_at: string; updated_at: string };
        Insert: Omit<Database["public"]["Tables"]["matches"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["matches"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "matches_initiator_id_fkey"; columns: ["initiator_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "matches_recipient_id_fkey"; columns: ["recipient_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      messages: {
        Row: { id: string; match_id: string; sender_id: string; content: string; message_num: number; is_verified: boolean; reply_to_id: string | null; edited_at: string | null; is_deleted: boolean; message_type: string; image_url: string | null; voice_url: string | null; read_at: string | null; expires_at: string | null; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["messages"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "messages_match_id_fkey"; columns: ["match_id"]; referencedRelation: "matches"; referencedColumns: ["id"] },
          { foreignKeyName: "messages_sender_id_fkey"; columns: ["sender_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "messages_reply_to_id_fkey"; columns: ["reply_to_id"]; referencedRelation: "messages"; referencedColumns: ["id"] }
        ];
      };
      message_reactions: {
        Row: { id: string; message_id: string; user_id: string; emoji: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["message_reactions"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["message_reactions"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "message_reactions_message_id_fkey"; columns: ["message_id"]; referencedRelation: "messages"; referencedColumns: ["id"] },
          { foreignKeyName: "message_reactions_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      hangouts: {
        Row: { id: string; match_id: string; place_id: string | null; scheduled_at: string; verified_at: string | null; duration_minutes: number | null; status: string; created_at: string; updated_at: string };
        Insert: Omit<Database["public"]["Tables"]["hangouts"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["hangouts"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "hangouts_match_id_fkey"; columns: ["match_id"]; referencedRelation: "matches"; referencedColumns: ["id"] },
          { foreignKeyName: "hangouts_place_id_fkey"; columns: ["place_id"]; referencedRelation: "places"; referencedColumns: ["id"] }
        ];
      };
      hangout_participants: {
        Row: { id: string; hangout_id: string; user_id: string; selfie_url: string | null; check_in_at: string | null; confirmed: boolean };
        Insert: Omit<Database["public"]["Tables"]["hangout_participants"]["Row"], "id">;
        Update: Partial<Database["public"]["Tables"]["hangout_participants"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "hangout_participants_hangout_id_fkey"; columns: ["hangout_id"]; referencedRelation: "hangouts"; referencedColumns: ["id"] },
          { foreignKeyName: "hangout_participants_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      ratings: {
        Row: { id: string; hangout_id: string; rater_id: string; ratee_id: string; score: boolean; comment: string | null; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["ratings"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["ratings"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "ratings_hangout_id_fkey"; columns: ["hangout_id"]; referencedRelation: "hangouts"; referencedColumns: ["id"] },
          { foreignKeyName: "ratings_rater_id_fkey"; columns: ["rater_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "ratings_ratee_id_fkey"; columns: ["ratee_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      points_history: {
        Row: { id: string; user_id: string; hangout_id: string | null; points: number; who_multiplier: number; where_multiplier: number; duration_multiplier: number; streak_bonus: number; season_points: number; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["points_history"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["points_history"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "points_history_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "points_history_hangout_id_fkey"; columns: ["hangout_id"]; referencedRelation: "hangouts"; referencedColumns: ["id"] }
        ];
      };
      streaks: {
        Row: { id: string; user_id: string; current_streak: number; longest_streak: number; last_week: number; streak_start: string | null; streak_end: string | null; updated_at: string };
        Insert: Omit<Database["public"]["Tables"]["streaks"]["Row"], "id" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["streaks"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "streaks_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      skins: {
        Row: { id: string; name: string; description: string | null; place_id: string | null; rarity: string; image_url: string | null; is_active: boolean; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["skins"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["skins"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "skins_place_id_fkey"; columns: ["place_id"]; referencedRelation: "places"; referencedColumns: ["id"] }
        ];
      };
      skin_collections: {
        Row: { id: string; user_id: string; skin_id: string; level: string; place_id: string | null; discovered_at: string; upgraded_at: string | null; mastered_at: string | null; review_count: number; friend_count: number };
        Insert: Omit<Database["public"]["Tables"]["skin_collections"]["Row"], "id" | "discovered_at">;
        Update: Partial<Database["public"]["Tables"]["skin_collections"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "skin_collections_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "skin_collections_skin_id_fkey"; columns: ["skin_id"]; referencedRelation: "skins"; referencedColumns: ["id"] },
          { foreignKeyName: "skin_collections_place_id_fkey"; columns: ["place_id"]; referencedRelation: "places"; referencedColumns: ["id"] }
        ];
      };
      quests: {
        Row: { id: string; title: string; description: string; objective_type: string; objective_count: number; reward_points: number; reward_skin_id: string | null; is_weekly: boolean; week_number: number | null; is_active: boolean; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["quests"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["quests"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "quests_reward_skin_id_fkey"; columns: ["reward_skin_id"]; referencedRelation: "skins"; referencedColumns: ["id"] }
        ];
      };
      quest_progress: {
        Row: { id: string; user_id: string; quest_id: string; progress: number; is_complete: boolean; completed_at: string | null; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["quest_progress"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["quest_progress"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "quest_progress_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "quest_progress_quest_id_fkey"; columns: ["quest_id"]; referencedRelation: "quests"; referencedColumns: ["id"] }
        ];
      };
      places: {
        Row: { id: string; name: string; description: string | null; category: string; latitude: number; longitude: number; address: string; skin_rarity: string | null; is_verified: boolean; created_at: string; updated_at: string };
        Insert: Omit<Database["public"]["Tables"]["places"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["places"]["Insert"]>;
        Relationships: [];
      };
      blocked_users: {
        Row: { id: string; blocker_id: string; blocked_id: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["blocked_users"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["blocked_users"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "blocked_users_blocker_id_fkey"; columns: ["blocker_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "blocked_users_blocked_id_fkey"; columns: ["blocked_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      user_reports: {
        Row: { id: string; reporter_id: string; reported_id: string; category: string; description: string | null; status: string; resolved_at: string | null; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["user_reports"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["user_reports"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "user_reports_reporter_id_fkey"; columns: ["reporter_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "user_reports_reported_id_fkey"; columns: ["reported_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      seasons: {
        Row: { id: string; name: string; start_date: string; end_date: string; is_active: boolean; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["seasons"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["seasons"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: { id: string; user_id: string; type: string; title: string; description: string | null; link: string | null; read: boolean; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["notifications"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "notifications_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] }
        ];
      };
      shop_listings: {
        Row: { id: string; place_id: string; owner_name: string; phone: string; description: string | null; is_paid: boolean; plan_type: string; monthly_fee: number | null; stripe_subscription_id: string | null; is_active: boolean; created_at: string; updated_at: string };
        Insert: Omit<Database["public"]["Tables"]["shop_listings"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["shop_listings"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "shop_listings_place_id_fkey"; columns: ["place_id"]; referencedRelation: "places"; referencedColumns: ["id"] }
        ];
      };
      muted_conversations: {
        Row: { id: string; user_id: string; match_id: string; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["muted_conversations"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["muted_conversations"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "muted_conversations_user_id_fkey"; columns: ["user_id"]; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "muted_conversations_match_id_fkey"; columns: ["match_id"]; referencedRelation: "matches"; referencedColumns: ["id"] }
        ];
      };
      audit_logs: {
        Row: { id: string; user_id: string | null; event_type: string; event_data: Record<string, unknown> | null; ip_address: string | null; created_at: string };
        Insert: Omit<Database["public"]["Tables"]["audit_logs"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
        Relationships: [
          { foreignKeyName: "audit_logs_user_id_fkey"; columns: ["user_id"]; referencedRelation: "auth.users"; referencedColumns: ["id"] }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      award_hangout_points: {
        Args: { p_user_id: string; p_hangout_id?: string | null; p_points: number; p_who_multiplier?: number; p_where_multiplier?: number; p_duration_multiplier?: number; p_streak_bonus?: number; p_season_points?: number };
        Returns: { success: boolean }[];
      };
      increment_streak: {
        Args: { p_user_id: string; p_current_week: number };
        Returns: { current_streak: number; longest_streak: number }[];
      };
      recalc_season_ranks: {
        Args: Record<string, never>;
        Returns: void[];
      };
      award_skin: {
        Args: { p_user_id: string; p_skin_id: string; p_place_id?: string | null };
        Returns: { id: string; new_discovery: boolean }[];
      };
    };
    Enums: Record<string, never>;
  };
}
