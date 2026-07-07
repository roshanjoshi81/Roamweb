-- =============================================================================
-- ROAM PRODUCTION REPAIR — Phase 1 + Phase 2 (Core Schema)
-- =============================================================================
-- Run this in Supabase SQL Editor, one block at a time.
-- Every statement is idempotent (IF NOT EXISTS / DO $$ guard pattern).
-- =============================================================================

-- =============================================================================
-- PHASE 1: Missing columns that block core app flows
-- =============================================================================
-- These columns are queried/inserted on every page load and registration.
-- Run this entire block at once — it is fully safe.

-- From migration 003: hide_profile
ALTER TABLE users ADD COLUMN IF NOT EXISTS hide_profile BOOLEAN DEFAULT false;

-- From migration 007: profile fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS age INTEGER;
ALTER TABLE users ADD COLUMN IF NOT EXISTS occupation TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS university TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS availability TEXT;

-- NEVER in any migration, but required by app/api/user/theme/route.ts and
-- app/api/user/settings/route.ts — the app was deployed before this migration
-- was written, or this column was manually added in a different branch.
ALTER TABLE users ADD COLUMN IF NOT EXISTS theme TEXT DEFAULT 'system';

-- From migration 004: message columns
ALTER TABLE messages ADD COLUMN IF NOT EXISTS reply_to_id UUID REFERENCES messages(id) ON DELETE SET NULL;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS message_type TEXT DEFAULT 'text';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS voice_url TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;

-- From migration 005: vanish mode columns
ALTER TABLE messages ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE matches ADD COLUMN IF NOT EXISTS vanish_mode BOOLEAN DEFAULT false;
ALTER TABLE matches ADD COLUMN IF NOT EXISTS vanish_timer INTERVAL DEFAULT INTERVAL '1 hour';

-- From migration 006: chat theme
ALTER TABLE matches ADD COLUMN IF NOT EXISTS chat_theme TEXT DEFAULT 'default';

-- =============================================================================
-- PHASE 2: Missing tables, indexes, and constraints
-- =============================================================================

-- From migration 003: muted_conversations table
CREATE TABLE IF NOT EXISTS muted_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, match_id)
);

CREATE INDEX IF NOT EXISTS idx_muted_conversations_user ON muted_conversations(user_id);

-- From migration 003: update user_reports check constraint
ALTER TABLE user_reports DROP CONSTRAINT IF EXISTS user_reports_category_check;
ALTER TABLE user_reports ADD CONSTRAINT user_reports_category_check
  CHECK (category IN ('spam', 'fake_profile', 'harassment', 'inappropriate', 'scam', 'no_show', 'other'));

-- From migration 004: message_reactions table
CREATE TABLE IF NOT EXISTS message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(message_id, user_id, emoji)
);

-- From migration 007: notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  link TEXT,
  read BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);

-- From migration 002: additional indexes
CREATE INDEX IF NOT EXISTS idx_messages_match_id_created ON messages(match_id, created_at);
CREATE INDEX IF NOT EXISTS idx_skins_place_id ON skins(place_id);
CREATE INDEX IF NOT EXISTS idx_user_reports_reporter ON user_reports(reporter_id);

-- =============================================================================
-- PHASE 3: Storage buckets
-- =============================================================================
-- Run separately after verifying Phase 1+2 succeed.

/*
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('selfies', 'selfies', false, 5242880, ARRAY['image/jpeg', 'image/png']),
  ('photos', 'photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
*/

-- =============================================================================
-- PHASE 4: RLS Policies
-- =============================================================================
-- IMPORTANT: Supabase SQL Editor does not support CREATE OR REPLACE POLICY.
-- All policies use DROP POLICY IF EXISTS + CREATE POLICY instead.
-- Enable RLS on tables that may not have it yet (safe to run multiple times)

DO $$ BEGIN
  ALTER TABLE muted_conversations ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- NOTE: Supabase SQL Editor does not support CREATE OR REPLACE POLICY
-- Use DROP + CREATE pattern instead for idempotency.

-- From migration 003
DROP POLICY IF EXISTS "Users can manage own mutes" ON muted_conversations;
CREATE POLICY "Users can manage own mutes"
  ON muted_conversations FOR ALL
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- From migration 004
DROP POLICY IF EXISTS "Users can view reactions in their conversations" ON message_reactions;
CREATE POLICY "Users can view reactions in their conversations" ON message_reactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM messages m
      JOIN matches mt ON mt.id = m.match_id
      WHERE m.id = message_id
      AND (mt.initiator_id = auth.uid() OR mt.recipient_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can add their own reactions" ON message_reactions;
CREATE POLICY "Users can add their own reactions" ON message_reactions
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can delete their own reactions" ON message_reactions;
CREATE POLICY "Users can delete their own reactions" ON message_reactions
  FOR DELETE USING (user_id = auth.uid());

-- From migration 007
DROP POLICY IF EXISTS "Users can read own notifications" ON notifications;
CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- From migration 002: policies on public tables
-- Use DROP + CREATE pattern instead of CREATE OR REPLACE

-- Blocked users
DROP POLICY IF EXISTS "Users can see own blocks" ON blocked_users;
CREATE POLICY "Users can see own blocks"
  ON blocked_users FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

DROP POLICY IF EXISTS "Users can block others" ON blocked_users;
CREATE POLICY "Users can block others"
  ON blocked_users FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

DROP POLICY IF EXISTS "Users can unblock" ON blocked_users;
CREATE POLICY "Users can unblock"
  ON blocked_users FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

-- User photos
DROP POLICY IF EXISTS "Anyone can view user photos" ON user_photos;
CREATE POLICY "Anyone can view user photos"
  ON user_photos FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can manage own photos" ON user_photos;
CREATE POLICY "Users can manage own photos"
  ON user_photos FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can update own photos" ON user_photos;
CREATE POLICY "Users can update own photos"
  ON user_photos FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can delete own photos" ON user_photos;
CREATE POLICY "Users can delete own photos"
  ON user_photos FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- User interests
DROP POLICY IF EXISTS "Anyone can view user interests" ON user_interests;
CREATE POLICY "Anyone can view user interests"
  ON user_interests FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can manage own interests" ON user_interests;
CREATE POLICY "Users can manage own interests"
  ON user_interests FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can delete own interests" ON user_interests;
CREATE POLICY "Users can delete own interests"
  ON user_interests FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Hangout participants
DROP POLICY IF EXISTS "Users can see participants in own hangouts" ON hangout_participants;
CREATE POLICY "Users can see participants in own hangouts"
  ON hangout_participants FOR SELECT
  USING (auth.uid() IN (
    SELECT u.auth_user_id FROM hangouts h
    JOIN hangout_participants hp2 ON hp2.hangout_id = h.id
    JOIN users u ON u.id = hp2.user_id
    WHERE h.id = hangout_id
  ));

DROP POLICY IF EXISTS "Users can join hangouts" ON hangout_participants;
CREATE POLICY "Users can join hangouts"
  ON hangout_participants FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Points history
DROP POLICY IF EXISTS "Users can see own points" ON points_history;
CREATE POLICY "Users can see own points"
  ON points_history FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Service role can insert points" ON points_history;
CREATE POLICY "Service role can insert points"
  ON points_history FOR INSERT
  WITH CHECK (true);

-- Streaks
DROP POLICY IF EXISTS "Users can see own streak" ON streaks;
CREATE POLICY "Users can see own streak"
  ON streaks FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can manage own streak" ON streaks;
CREATE POLICY "Users can manage own streak"
  ON streaks FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can update own streak" ON streaks;
CREATE POLICY "Users can update own streak"
  ON streaks FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Skin collections
DROP POLICY IF EXISTS "Users can see own skins" ON skin_collections;
CREATE POLICY "Users can see own skins"
  ON skin_collections FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can update own skins" ON skin_collections;
CREATE POLICY "Users can update own skins"
  ON skin_collections FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Quest progress
DROP POLICY IF EXISTS "Users can see own quests" ON quest_progress;
CREATE POLICY "Users can see own quests"
  ON quest_progress FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can insert own quest progress" ON quest_progress;
CREATE POLICY "Users can insert own quest progress"
  ON quest_progress FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

DROP POLICY IF EXISTS "Users can update own quests" ON quest_progress;
CREATE POLICY "Users can update own quests"
  ON quest_progress FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Quests
DROP POLICY IF EXISTS "Anyone can view active quests" ON quests;
CREATE POLICY "Anyone can view active quests"
  ON quests FOR SELECT
  USING (is_active = true);

-- Seasons
DROP POLICY IF EXISTS "Anyone can view seasons" ON seasons;
CREATE POLICY "Anyone can view seasons"
  ON seasons FOR SELECT
  USING (true);

-- User reports
DROP POLICY IF EXISTS "Users can report others" ON user_reports;
CREATE POLICY "Users can report others"
  ON user_reports FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = reporter_id));

DROP POLICY IF EXISTS "Users can see own reports" ON user_reports;
CREATE POLICY "Users can see own reports"
  ON user_reports FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = reporter_id));

-- =============================================================================
-- Storage policies (NEED DO $$ workaround — SQL Editor parser chokes on
-- CREATE POLICY for storage.objects due to the storage extension's internal
-- trigger mechanism)
-- =============================================================================

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can upload own selfies') THEN
    EXECUTE 'CREATE POLICY "Users can upload own selfies" ON storage.objects FOR INSERT WITH CHECK (bucket_id = ''selfies'' AND auth.role() = ''authenticated'' AND (storage.foldername(name))[1] = auth.uid()::text)';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can read own selfies') THEN
    EXECUTE 'CREATE POLICY "Users can read own selfies" ON storage.objects FOR SELECT USING (bucket_id = ''selfies'' AND auth.role() = ''authenticated'' AND (storage.foldername(name))[1] = auth.uid()::text)';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can update own selfies') THEN
    EXECUTE 'CREATE POLICY "Users can update own selfies" ON storage.objects FOR UPDATE USING (bucket_id = ''selfies'' AND auth.role() = ''authenticated'' AND (storage.foldername(name))[1] = auth.uid()::text)';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can delete own selfies') THEN
    EXECUTE 'CREATE POLICY "Users can delete own selfies" ON storage.objects FOR DELETE USING (bucket_id = ''selfies'' AND auth.role() = ''authenticated'' AND (storage.foldername(name))[1] = auth.uid()::text)';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Anyone can view photos') THEN
    EXECUTE 'CREATE POLICY "Anyone can view photos" ON storage.objects FOR SELECT USING (bucket_id = ''photos'')';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can upload photos') THEN
    EXECUTE 'CREATE POLICY "Users can upload photos" ON storage.objects FOR INSERT WITH CHECK (bucket_id = ''photos'' AND auth.role() = ''authenticated'')';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='Users can update own photos') THEN
    EXECUTE 'CREATE POLICY "Users can update own photos" ON storage.objects FOR UPDATE USING (bucket_id = ''photos'' AND auth.role() = ''authenticated'' AND (storage.foldername(name))[1] = auth.uid()::text)';
  END IF;
END $$;

-- =============================================================================
-- PHASE 5: Functions (with search_path hardening)
-- =============================================================================

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'award_hangout_points') THEN
    CREATE FUNCTION award_hangout_points(
      p_user_id UUID,
      p_hangout_id UUID DEFAULT NULL,
      p_points INTEGER,
      p_who_multiplier DECIMAL DEFAULT 1.0,
      p_where_multiplier DECIMAL DEFAULT 1.0,
      p_duration_multiplier DECIMAL DEFAULT 1.0,
      p_streak_bonus INTEGER DEFAULT 0,
      p_season_points INTEGER DEFAULT 0
    ) RETURNS JSONB
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = 'public'
    AS $$
    DECLARE
      v_old_points INTEGER;
      v_old_hangouts INTEGER;
      v_existing_count INTEGER;
    BEGIN
      SELECT COUNT(*) INTO v_existing_count
      FROM points_history
      WHERE hangout_id = p_hangout_id AND user_id = p_user_id;

      IF v_existing_count > 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Points already awarded for this hangout');
      END IF;

      IF p_points > 5000 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Points exceed maximum allowed');
      END IF;

      INSERT INTO points_history (
        user_id, hangout_id, points, who_multiplier, where_multiplier,
        duration_multiplier, streak_bonus, season_points
      ) VALUES (
        p_user_id, p_hangout_id, p_points, p_who_multiplier, p_where_multiplier,
        p_duration_multiplier, p_streak_bonus, p_season_points
      );

      UPDATE users SET
        season_points = season_points + p_season_points,
        total_hangouts = total_hangouts + 1
      WHERE id = p_user_id
      RETURNING season_points, total_hangouts INTO v_old_points, v_old_hangouts;

      RETURN jsonb_build_object(
        'success', true,
        'season_points', v_old_points,
        'total_hangouts', v_old_hangouts
      );
    END;
    $$;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'increment_streak') THEN
    CREATE FUNCTION increment_streak(
      p_user_id UUID,
      p_current_week INTEGER
    ) RETURNS JSONB
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = 'public'
    AS $$
    DECLARE
      v_streak RECORD;
      v_new_streak INTEGER;
      v_new_longest INTEGER;
    BEGIN
      INSERT INTO streaks (user_id, current_streak, longest_streak, last_week, streak_start)
      VALUES (p_user_id, 1, 1, p_current_week, CURRENT_DATE)
      ON CONFLICT (user_id) DO UPDATE SET
        last_week = p_current_week,
        current_streak = CASE
          WHEN streaks.last_week = p_current_week - 1 THEN streaks.current_streak + 1
          WHEN streaks.last_week = p_current_week THEN streaks.current_streak
          ELSE 1
        END,
        longest_streak = GREATEST(
          streaks.longest_streak,
          CASE
            WHEN streaks.last_week = p_current_week - 1 THEN streaks.current_streak + 1
            WHEN streaks.last_week = p_current_week THEN streaks.current_streak
            ELSE 1
          END
        ),
        streak_end = CASE
          WHEN streaks.last_week = p_current_week - 1 THEN NULL
          WHEN streaks.last_week = p_current_week THEN streaks.streak_end
          ELSE CURRENT_DATE
        END,
        updated_at = NOW()
      RETURNING * INTO v_streak;

      UPDATE users SET
        current_streak = v_streak.current_streak,
        longest_streak = v_streak.longest_streak
      WHERE id = p_user_id;

      RETURN jsonb_build_object(
        'success', true,
        'current_streak', v_streak.current_streak,
        'longest_streak', v_streak.longest_streak
      );
    END;
    $$;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'recalc_season_ranks') THEN
    CREATE FUNCTION recalc_season_ranks()
    RETURNS void
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = 'public'
    AS $$
    BEGIN
      UPDATE users u
      SET season_rank = sub.rank
      FROM (
        SELECT id, ROW_NUMBER() OVER (ORDER BY season_points DESC) AS rank
        FROM users
        WHERE season_points > 0
      ) sub
      WHERE u.id = sub.id;
    END;
    $$;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'award_skin') THEN
    CREATE FUNCTION award_skin(
      p_user_id UUID,
      p_skin_id UUID,
      p_place_id UUID DEFAULT NULL
    ) RETURNS JSONB
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = 'public'
    AS $$
    DECLARE
      v_discovered BOOLEAN;
    BEGIN
      INSERT INTO skin_collections (user_id, skin_id, level, place_id)
      VALUES (p_user_id, p_skin_id, 'discovered', p_place_id)
      ON CONFLICT (user_id, skin_id) DO NOTHING;

      GET DIAGNOSTICS v_discovered = ROW_COUNT;
      IF v_discovered THEN
        RETURN jsonb_build_object('success', true, 'new_discovery', true);
      ELSE
        RETURN jsonb_build_object('success', true, 'new_discovery', false);
      END IF;
    END;
    $$;
  END IF;
END $$;

-- =============================================================================
-- FINAL STEP: Refresh PostgREST schema cache
-- =============================================================================
-- Uncomment and run this AFTER all phases succeed to make PostgREST aware of
-- the new columns.
--
-- NOTIFY pgrst, 'reload schema';
--
-- Or use Supabase Dashboard → Settings → API → "Reload API cache"
-- =============================================================================
