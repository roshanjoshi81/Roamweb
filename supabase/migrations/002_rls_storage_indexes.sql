-- ===== 002: RLS Policies, Storage Buckets, Indexes =====
-- Run after 001_initial_schema.sql
-- Safe to re-run: uses CREATE OR REPLACE POLICY and ON CONFLICT

-- ===== STORAGE BUCKETS =====
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('selfies', 'selfies', false, 5242880, ARRAY['image/jpeg', 'image/png']),
  ('photos', 'photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage objects (required for policies to take effect)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Storage RLS: selfies (private)
CREATE OR REPLACE POLICY "Users can upload own selfies"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'selfies' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE OR REPLACE POLICY "Users can read own selfies"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'selfies' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE OR REPLACE POLICY "Users can update own selfies"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'selfies' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE OR REPLACE POLICY "Users can delete own selfies"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'selfies' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage RLS: photos (public read, authenticated upload)
CREATE OR REPLACE POLICY "Anyone can view photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'photos');

CREATE OR REPLACE POLICY "Users can upload photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'photos' AND
    auth.role() = 'authenticated'
  );

CREATE OR REPLACE POLICY "Users can update own photos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'photos' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ===== BLOCKED USERS RLS =====
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE POLICY "Users can see own blocks"
  ON blocked_users FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

CREATE OR REPLACE POLICY "Users can block others"
  ON blocked_users FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

CREATE OR REPLACE POLICY "Users can unblock"
  ON blocked_users FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

-- ===== USER PHOTOS RLS =====
CREATE OR REPLACE POLICY "Anyone can view user photos"
  ON user_photos FOR SELECT
  USING (true);

CREATE OR REPLACE POLICY "Users can manage own photos"
  ON user_photos FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can update own photos"
  ON user_photos FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can delete own photos"
  ON user_photos FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- ===== USER INTERESTS RLS =====
CREATE OR REPLACE POLICY "Anyone can view user interests"
  ON user_interests FOR SELECT
  USING (true);

CREATE OR REPLACE POLICY "Users can manage own interests"
  ON user_interests FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can delete own interests"
  ON user_interests FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- ===== HANGOUT PARTICIPANTS RLS =====
CREATE OR REPLACE POLICY "Users can see participants in own hangouts"
  ON hangout_participants FOR SELECT
  USING (auth.uid() IN (
    SELECT u.auth_user_id FROM hangouts h
    JOIN hangout_participants hp2 ON hp2.hangout_id = h.id
    JOIN users u ON u.id = hp2.user_id
    WHERE h.id = hangout_id
  ));

CREATE OR REPLACE POLICY "Users can join hangouts"
  ON hangout_participants FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- ===== POINTS HISTORY RLS =====
CREATE OR REPLACE POLICY "Users can see own points"
  ON points_history FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Service role can insert points"
  ON points_history FOR INSERT
  WITH CHECK (true);

-- ===== STREAKS RLS =====
CREATE OR REPLACE POLICY "Users can see own streak"
  ON streaks FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can manage own streak"
  ON streaks FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can update own streak"
  ON streaks FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- ===== SKIN COLLECTIONS RLS =====
CREATE OR REPLACE POLICY "Users can see own skins"
  ON skin_collections FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can update own skins"
  ON skin_collections FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- ===== QUEST PROGRESS RLS =====
CREATE OR REPLACE POLICY "Users can see own quests"
  ON quest_progress FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can insert own quest progress"
  ON quest_progress FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE OR REPLACE POLICY "Users can update own quests"
  ON quest_progress FOR UPDATE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- ===== QUESTS RLS =====
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE POLICY "Anyone can view active quests"
  ON quests FOR SELECT
  USING (is_active = true);

-- ===== SEASONS RLS =====
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE POLICY "Anyone can view seasons"
  ON seasons FOR SELECT
  USING (true);

-- ===== USER REPORTS RLS =====
CREATE OR REPLACE POLICY "Users can report others"
  ON user_reports FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = reporter_id));

CREATE OR REPLACE POLICY "Users can see own reports"
  ON user_reports FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = reporter_id));

-- ===== INDEXES =====
CREATE INDEX IF NOT EXISTS idx_messages_match_id_created
  ON messages(match_id, created_at);

CREATE INDEX IF NOT EXISTS idx_skins_place_id
  ON skins(place_id);

CREATE INDEX IF NOT EXISTS idx_user_reports_reporter
  ON user_reports(reporter_id);

-- ===== ANTI-CHEAT: ATOMIC POINTS AWARD =====
CREATE OR REPLACE FUNCTION award_hangout_points(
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
AS $$
DECLARE
  v_old_points INTEGER;
  v_old_hangouts INTEGER;
  v_existing_count INTEGER;
BEGIN
  -- Anti-cheat: prevent duplicate points for same hangout
  SELECT COUNT(*) INTO v_existing_count
  FROM points_history
  WHERE hangout_id = p_hangout_id AND user_id = p_user_id;

  IF v_existing_count > 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Points already awarded for this hangout');
  END IF;

  -- Anti-cheat: cap maximum points per hangout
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

-- ===== STREAK INCREMENT FUNCTION =====
CREATE OR REPLACE FUNCTION increment_streak(
  p_user_id UUID,
  p_current_week INTEGER
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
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

-- ===== SEASON RANK CALCULATION =====
CREATE OR REPLACE FUNCTION recalc_season_ranks()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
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

-- ===== SKIN AWARD FUNCTION =====
CREATE OR REPLACE FUNCTION award_skin(
  p_user_id UUID,
  p_skin_id UUID,
  p_place_id UUID DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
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
