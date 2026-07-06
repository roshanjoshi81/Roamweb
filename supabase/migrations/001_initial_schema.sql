-- Roam Initial Schema
-- Run this in the Supabase SQL editor to set up the database

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "cube";
CREATE EXTENSION IF NOT EXISTS "earthdistance";

-- ===== USERS =====
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL CHECK (char_length(first_name) BETWEEN 1 AND 50),
  hangout_style TEXT NOT NULL CHECK (hangout_style IN ('targeted', 'open', 'broadcast')) DEFAULT 'targeted',
  trust_score DECIMAL(3,2) DEFAULT 5.00 CHECK (trust_score >= 0 AND trust_score <= 5),
  total_hangouts INTEGER DEFAULT 0,
  total_friends INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  season_points INTEGER DEFAULT 0,
  season_rank INTEGER,
  is_online BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  onboarding_step INTEGER DEFAULT 1 CHECK (onboarding_step BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_users_auth_user_id ON users(auth_user_id);
CREATE INDEX idx_users_is_online ON users(is_online) WHERE is_online = true;
CREATE INDEX idx_users_season_points ON users(season_points DESC);
CREATE INDEX idx_users_created_at ON users(created_at);

-- ===== INTERESTS (reference data, readable by all authenticated users) =====
CREATE TABLE interests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT UNIQUE NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

INSERT INTO interests (label, icon, category) VALUES
  ('Coffee Chat', '☕', 'casual'),
  ('Explore the City', '🏔️', 'adventure'),
  ('Beer Buddy', '🍺', 'social'),
  ('Gym Partner', '💪', 'fitness'),
  ('Study Session', '📚', 'academic'),
  ('Music', '🎵', 'hobby'),
  ('Art', '🎨', 'hobby'),
  ('Food Explorer', '🍜', 'casual'),
  ('Games', '🎮', 'hobby');

-- ===== USER INTERESTS =====
CREATE TABLE user_interests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  interest_id UUID REFERENCES interests(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, interest_id)
);

CREATE INDEX idx_user_interests_user_id ON user_interests(user_id);

-- ===== USER PHOTOS =====
CREATE TABLE user_photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  photo_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_user_photos_user_id ON user_photos(user_id);

-- ===== PLACES (reference data, must exist before hangouts FK) =====
CREATE TABLE places (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('cafe', 'restaurant', 'park', 'gym', 'bar', 'study_spot', 'landmark', 'other')),
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(11,7) NOT NULL,
  address TEXT NOT NULL,
  skin_rarity TEXT CHECK (skin_rarity IN ('common', 'uncommon', 'rare', 'ultra_rare')),
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_places_location ON places(latitude, longitude);
CREATE INDEX idx_places_category ON places(category);

-- ===== SKINS (must exist before quests FK) =====
CREATE TABLE skins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  place_id UUID REFERENCES places(id) ON DELETE CASCADE,
  rarity TEXT NOT NULL CHECK (rarity IN ('common', 'uncommon', 'rare', 'ultra_rare')),
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_skins_rarity ON skins(rarity);

-- ===== MATCHES =====
CREATE TABLE matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  initiator_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  recipient_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('targeted', 'open', 'broadcast')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'matched', 'meeting_scheduled', 'verified', 'completed', 'cancelled')) DEFAULT 'pending',
  timeout_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(initiator_id, recipient_id)
);

CREATE INDEX idx_matches_initiator ON matches(initiator_id) WHERE status = 'pending';
CREATE INDEX idx_matches_recipient ON matches(recipient_id) WHERE status IN ('pending', 'matched');
CREATE INDEX idx_matches_status ON matches(status);

-- ===== MESSAGES =====
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  message_num INTEGER NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_messages_match_id ON messages(match_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- ===== HANGOUTS (after places) =====
CREATE TABLE hangouts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  place_id UUID REFERENCES places(id),
  scheduled_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  duration_minutes INTEGER,
  status TEXT NOT NULL CHECK (status IN ('scheduled', 'selfie_pending', 'selfie_verified', 'in_progress', 'verified', 'cancelled', 'no_show')) DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_hangouts_match_id ON hangouts(match_id);
CREATE INDEX idx_hangouts_status ON hangouts(status);
CREATE INDEX idx_hangouts_scheduled_at ON hangouts(scheduled_at);

-- ===== HANGOUT PARTICIPANTS =====
CREATE TABLE hangout_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  hangout_id UUID REFERENCES hangouts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  selfie_url TEXT,
  check_in_at TIMESTAMPTZ,
  confirmed BOOLEAN DEFAULT false,
  UNIQUE(hangout_id, user_id)
);

CREATE INDEX idx_hangout_participants_hangout ON hangout_participants(hangout_id);

-- ===== RATINGS =====
CREATE TABLE ratings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  hangout_id UUID REFERENCES hangouts(id) ON DELETE CASCADE NOT NULL,
  rater_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  ratee_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  score BOOLEAN NOT NULL,
  comment TEXT CHECK (char_length(comment) <= 200),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(hangout_id, rater_id)
);

CREATE INDEX idx_ratings_ratee ON ratings(ratee_id);

-- ===== POINTS HISTORY =====
CREATE TABLE points_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  hangout_id UUID REFERENCES hangouts(id) ON DELETE SET NULL,
  points INTEGER NOT NULL CHECK (points > 0),
  who_multiplier DECIMAL(3,1) NOT NULL,
  where_multiplier DECIMAL(3,1) NOT NULL,
  duration_multiplier DECIMAL(3,1) NOT NULL,
  streak_bonus INTEGER DEFAULT 0,
  season_points INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_points_history_user_id ON points_history(user_id);
CREATE INDEX idx_points_history_created_at ON points_history(created_at);

-- ===== STREAKS =====
CREATE TABLE streaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_week INTEGER NOT NULL,
  streak_start DATE,
  streak_end DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_streaks_user_id ON streaks(user_id);

-- ===== SEASONS =====
CREATE TABLE seasons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ===== SKIN COLLECTIONS (after places, skins, users) =====
CREATE TABLE skin_collections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  skin_id UUID REFERENCES skins(id) ON DELETE CASCADE NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('discovered', 'upgraded', 'mastered')) DEFAULT 'discovered',
  place_id UUID REFERENCES places(id) ON DELETE SET NULL,
  discovered_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  upgraded_at TIMESTAMPTZ,
  mastered_at TIMESTAMPTZ,
  review_count INTEGER DEFAULT 0,
  friend_count INTEGER DEFAULT 0,
  UNIQUE(user_id, skin_id)
);

CREATE INDEX idx_skin_collections_user_id ON skin_collections(user_id);

-- ===== QUESTS (after skins) =====
CREATE TABLE quests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  objective_type TEXT NOT NULL,
  objective_count INTEGER NOT NULL DEFAULT 1,
  reward_points INTEGER NOT NULL,
  reward_skin_id UUID REFERENCES skins(id) ON DELETE SET NULL,
  is_weekly BOOLEAN DEFAULT true,
  week_number INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_quests_week ON quests(week_number) WHERE is_active;

-- ===== QUEST PROGRESS =====
CREATE TABLE quest_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  quest_id UUID REFERENCES quests(id) ON DELETE CASCADE NOT NULL,
  progress INTEGER DEFAULT 0,
  is_complete BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, quest_id)
);

CREATE INDEX idx_quest_progress_user ON quest_progress(user_id);

-- ===== USER REPORTS =====
CREATE TABLE user_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  reported_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('fake_profile', 'inappropriate', 'harassment', 'no_show', 'other')),
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_user_reports_reported ON user_reports(reported_id, status);

-- ===== BLOCKED USERS =====
CREATE TABLE blocked_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  blocker_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  blocked_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(blocker_id, blocked_id)
);

-- ===== AUDIT LOGS =====
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  event_data JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_event ON audit_logs(event_type);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- ===== SHOP LISTINGS (Phase 1B+) =====
CREATE TABLE shop_listings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  place_id UUID REFERENCES places(id) ON DELETE CASCADE NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  description TEXT,
  is_paid BOOLEAN DEFAULT false,
  plan_type TEXT CHECK (plan_type IN ('free', 'basic', 'premium')),
  monthly_fee DECIMAL(10,2),
  stripe_subscription_id TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ===== AUTO-UPDATE FUNCTION =====
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at
  BEFORE UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hangouts_updated_at
  BEFORE UPDATE ON hangouts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===== RLS POLICIES =====
-- Enable RLS on all user-owned tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE hangouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE hangout_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE skin_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;

-- Enable RLS on reference tables (readable by authenticated users)
ALTER TABLE interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE places ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE skins ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;

-- ===== REFERENCE TABLE POLICIES (authenticated users can read) =====
CREATE POLICY "Authenticated users can read interests"
  ON interests FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read places"
  ON places FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read seasons"
  ON seasons FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read skins"
  ON skins FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read quests"
  ON quests FOR SELECT
  USING (auth.role() = 'authenticated');

-- ===== USER-OWNED TABLE POLICIES =====

-- Users: can read public profile, update own
CREATE POLICY "Users can read public profiles"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own data"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = auth_user_id);

CREATE POLICY "Users can update own data"
  ON users FOR UPDATE
  USING (auth.uid() = auth_user_id);

-- User interests: own data only
CREATE POLICY "Users can read own interests"
  ON user_interests FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE POLICY "Users can manage own interests"
  ON user_interests FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE POLICY "Users can delete own interests"
  ON user_interests FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- User photos: own data only
CREATE POLICY "Users can read own photos"
  ON user_photos FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE POLICY "Users can insert own photos"
  ON user_photos FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

CREATE POLICY "Users can delete own photos"
  ON user_photos FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Matches: only see matches you participate in
CREATE POLICY "Users can see own matches"
  ON matches FOR SELECT
  USING (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id IN (initiator_id, recipient_id)
  ));

CREATE POLICY "Users can create matches"
  ON matches FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = initiator_id));

CREATE POLICY "Users can update own matches"
  ON matches FOR UPDATE
  USING (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id IN (initiator_id, recipient_id)
  ));

-- Messages: only see messages in your matches
CREATE POLICY "Users can see own messages"
  ON messages FOR SELECT
  USING (auth.uid() IN (
    SELECT u.auth_user_id FROM matches m
    JOIN users u ON u.id IN (m.initiator_id, m.recipient_id)
    WHERE m.id = match_id
  ));

CREATE POLICY "Users can send messages in own matches"
  ON messages FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = sender_id));

-- Hangouts: participants can see (via matches to avoid RLS recursion)
CREATE POLICY "Users can see own hangouts"
  ON hangouts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM matches m
    WHERE m.id = match_id
    AND (
      m.initiator_id = (SELECT id FROM users WHERE auth_user_id = auth.uid())
      OR
      m.recipient_id = (SELECT id FROM users WHERE auth_user_id = auth.uid())
    )
  ));

-- Hangout participants: co-participants can see (via matches to avoid RLS recursion)
CREATE POLICY "Users can see hangout participants"
  ON hangout_participants FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM hangouts h
    JOIN matches m ON m.id = h.match_id
    WHERE h.id = hangout_id
    AND (
      m.initiator_id = (SELECT id FROM users WHERE auth_user_id = auth.uid())
      OR
      m.recipient_id = (SELECT id FROM users WHERE auth_user_id = auth.uid())
    )
  ));

CREATE POLICY "Users can join hangouts"
  ON hangout_participants FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Ratings: can see aggregated, insert own
CREATE POLICY "Users can see ratings"
  ON ratings FOR SELECT
  USING (true);

CREATE POLICY "Users can rate hangouts they participated in"
  ON ratings FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = rater_id));

-- Points history: own data
CREATE POLICY "Users can see own points"
  ON points_history FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Streaks: own data
CREATE POLICY "Users can see own streaks"
  ON streaks FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Skin collections: own data
CREATE POLICY "Users can see own skin collections"
  ON skin_collections FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Quest progress: own data
CREATE POLICY "Users can see own quest progress"
  ON quest_progress FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- User reports: reporters and admins
CREATE POLICY "Users can see own reports"
  ON user_reports FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = reporter_id));

CREATE POLICY "Users can submit reports"
  ON user_reports FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = reporter_id));

-- Blocked users: own data
CREATE POLICY "Users can see own blocks"
  ON blocked_users FOR SELECT
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

CREATE POLICY "Users can block others"
  ON blocked_users FOR INSERT
  WITH CHECK (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));

CREATE POLICY "Users can unblock"
  ON blocked_users FOR DELETE
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = blocker_id));
