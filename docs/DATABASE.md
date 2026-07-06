# Database Design

## Technology

Supabase (PostgreSQL 15+) with Row Level Security (RLS) enabled on all user-owned tables.

## ER Diagram

```mermaid
erDiagram
    users ||--o{ hangouts : "participates in"
    users ||--o{ matches : "has"
    users ||--o{ messages : "sends"
    users ||--o{ ratings : "gives"
    users ||--o{ user_interests : "has"
    users ||--o{ user_photos : "has"
    users ||--o{ skin_collections : "owns"
    users ||--o{ quest_progress : "tracks"
    users ||--o{ points_history : "earns"
    users ||--o{ user_reports : "reports or is reported"
    
    hangouts ||--o{ hangout_verifications : "requires"
    hangouts ||--o{ ratings : "receives"
    hangouts ||--o{ hangout_participants : "has"
    
    places ||--o{ hangouts : "located at"
    places ||--o{ skins : "can drop"
    places ||--o{ shop_listings : "has"
    
    matches ||--o{ messages : "contains"
    
    interests ||--o{ user_interests : "selected by"
    interests ||--o{ quest_requirements : "referenced in"
    
    quests ||--o{ quest_progress : "tracked by"
    quests ||--o{ quest_requirements : "defines"
```

## Schema

### users
```sql
CREATE TABLE users (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  phone           TEXT UNIQUE NOT NULL,
  first_name      TEXT NOT NULL CHECK (char_length(first_name) BETWEEN 1 AND 50),
  hangout_style   TEXT NOT NULL CHECK (hangout_style IN ('targeted', 'open', 'broadcast')) DEFAULT 'targeted',
  trust_score     DECIMAL(3,2) DEFAULT 5.00 CHECK (trust_score >= 0 AND trust_score <= 5),
  total_hangouts  INTEGER DEFAULT 0,
  total_friends   INTEGER DEFAULT 0,
  current_streak  INTEGER DEFAULT 0,
  longest_streak  INTEGER DEFAULT 0,
  season_points   INTEGER DEFAULT 0,
  season_rank     INTEGER,
  is_online       BOOLEAN DEFAULT false,
  is_verified     BOOLEAN DEFAULT false,
  onboarding_step INTEGER DEFAULT 1 CHECK (onboarding_step BETWEEN 1 AND 5),
  created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_users_auth_user_id ON users(auth_user_id);
CREATE INDEX idx_users_is_online ON users(is_online) WHERE is_online = true;
CREATE INDEX idx_users_season_points ON users(season_points DESC);
CREATE INDEX idx_users_created_at ON users(created_at);
```

### interests
```sql
CREATE TABLE interests (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  label       TEXT UNIQUE NOT NULL,
  icon        TEXT NOT NULL,
  category    TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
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
```

### user_interests
```sql
CREATE TABLE user_interests (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  interest_id UUID REFERENCES interests(id) ON DELETE CASCADE NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, interest_id)
);

CREATE INDEX idx_user_interests_user_id ON user_interests(user_id);
```

### user_photos
```sql
CREATE TABLE user_photos (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  photo_url   TEXT NOT NULL,
  is_primary  BOOLEAN DEFAULT false,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_user_photos_user_id ON user_photos(user_id);
```

### matches
```sql
CREATE TABLE matches (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  initiator_id    UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  recipient_id    UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  mode            TEXT NOT NULL CHECK (mode IN ('targeted', 'open', 'broadcast')),
  status          TEXT NOT NULL CHECK (status IN ('pending', 'matched', 'meeting_scheduled', 'verified', 'completed', 'cancelled')) DEFAULT 'pending',
  timeout_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(initiator_id, recipient_id)
);

CREATE INDEX idx_matches_initiator ON matches(initiator_id) WHERE status = 'pending';
CREATE INDEX idx_matches_recipient ON matches(recipient_id) WHERE status IN ('pending', 'matched');
CREATE INDEX idx_matches_status ON matches(status);
```

### messages
```sql
CREATE TABLE messages (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id    UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  sender_id   UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content     TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  message_num INTEGER NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_messages_match_id ON messages(match_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

### hangouts
```sql
CREATE TABLE hangouts (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id        UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  place_id        UUID REFERENCES places(id),
  scheduled_at    TIMESTAMPTZ NOT NULL,
  verified_at     TIMESTAMPTZ,
  duration_minutes INTEGER,
  status          TEXT NOT NULL CHECK (status IN ('scheduled', 'selfie_pending', 'selfie_verified', 'in_progress', 'verified', 'cancelled', 'no_show')) DEFAULT 'scheduled',
  created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_hangouts_match_id ON hangouts(match_id);
CREATE INDEX idx_hangouts_status ON hangouts(status);
CREATE INDEX idx_hangouts_scheduled_at ON hangouts(scheduled_at);
```

### hangout_participants
```sql
CREATE TABLE hangout_participants (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  hangout_id  UUID REFERENCES hangouts(id) ON DELETE CASCADE NOT NULL,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  selfie_url  TEXT,
  check_in_at TIMESTAMPTZ,
  confirmed   BOOLEAN DEFAULT false,
  UNIQUE(hangout_id, user_id)
);

CREATE INDEX idx_hangout_participants_hangout ON hangout_participants(hangout_id);
```

### ratings
```sql
CREATE TABLE ratings (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  hangout_id  UUID REFERENCES hangouts(id) ON DELETE CASCADE NOT NULL,
  rater_id    UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  ratee_id    UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  score       BOOLEAN NOT NULL,
  comment     TEXT CHECK (char_length(comment) <= 200),
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(hangout_id, rater_id)
);

CREATE INDEX idx_ratings_ratee ON ratings(ratee_id);
```

### points_history
```sql
CREATE TABLE points_history (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  hangout_id    UUID REFERENCES hangouts(id) ON DELETE SET NULL,
  points        INTEGER NOT NULL CHECK (points > 0),
  who_multiplier DECIMAL(3,1) NOT NULL,
  where_multiplier DECIMAL(3,1) NOT NULL,
  duration_multiplier DECIMAL(3,1) NOT NULL,
  streak_bonus  INTEGER DEFAULT 0,
  season_points INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_points_history_user_id ON points_history(user_id);
CREATE INDEX idx_points_history_created_at ON points_history(created_at);
```

### streaks
```sql
CREATE TABLE streaks (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  current_streak  INTEGER DEFAULT 0,
  longest_streak  INTEGER DEFAULT 0,
  last_week       INTEGER NOT NULL,
  streak_start    DATE,
  streak_end      DATE,
  updated_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_streaks_user_id ON streaks(user_id);
```

### seasons
```sql
CREATE TABLE seasons (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  is_active   BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
```

### places
```sql
CREATE TABLE places (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT,
  category      TEXT NOT NULL CHECK (category IN ('cafe', 'restaurant', 'park', 'gym', 'bar', 'study_spot', 'landmark', 'other')),
  latitude      DECIMAL(10,7) NOT NULL,
  longitude     DECIMAL(10,7) NOT NULL,
  address       TEXT NOT NULL,
  skin_rarity   TEXT CHECK (skin_rarity IN ('common', 'uncommon', 'rare', 'ultra_rare')),
  is_verified   BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_places_location ON places(latitude, longitude);
CREATE INDEX idx_places_category ON places(category);
```

### skins
```sql
CREATE TABLE skins (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  place_id    UUID REFERENCES places(id) ON DELETE CASCADE,
  rarity      TEXT NOT NULL CHECK (rarity IN ('common', 'uncommon', 'rare', 'ultra_rare')),
  image_url   TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_skins_rarity ON skins(rarity);
```

### skin_collections
```sql
CREATE TABLE skin_collections (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  skin_id     UUID REFERENCES skins(id) ON DELETE CASCADE NOT NULL,
  level       TEXT NOT NULL CHECK (level IN ('discovered', 'upgraded', 'mastered')) DEFAULT 'discovered',
  place_id    UUID REFERENCES places(id) ON DELETE SET NULL,
  discovered_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  upgraded_at TIMESTAMPTZ,
  mastered_at TIMESTAMPTZ,
  review_count INTEGER DEFAULT 0,
  friend_count INTEGER DEFAULT 0,
  UNIQUE(user_id, skin_id)
);

CREATE INDEX idx_skin_collections_user_id ON skin_collections(user_id);
```

### quests
```sql
CREATE TABLE quests (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  objective_type TEXT NOT NULL,
  objective_count INTEGER NOT NULL DEFAULT 1,
  reward_points  INTEGER NOT NULL,
  reward_skin_id UUID REFERENCES skins(id) ON DELETE SET NULL,
  is_weekly      BOOLEAN DEFAULT true,
  week_number    INTEGER,
  is_active      BOOLEAN DEFAULT true,
  created_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_quests_week ON quests(week_number) WHERE is_active;
```

### quest_progress
```sql
CREATE TABLE quest_progress (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  quest_id    UUID REFERENCES quests(id) ON DELETE CASCADE NOT NULL,
  progress    INTEGER DEFAULT 0,
  is_complete BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, quest_id)
);

CREATE INDEX idx_quest_progress_user ON quest_progress(user_id);
```

### user_reports
```sql
CREATE TABLE user_reports (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  reported_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('fake_profile', 'inappropriate', 'harassment', 'no_show', 'other')),
  description TEXT,
  status      TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  resolved_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_user_reports_reported ON user_reports(reported_id, status);
```

### shop_listings (Phase 1B+)
```sql
CREATE TABLE shop_listings (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  place_id    UUID REFERENCES places(id) ON DELETE CASCADE NOT NULL,
  owner_name  TEXT NOT NULL,
  phone       TEXT NOT NULL,
  description TEXT,
  is_paid     BOOLEAN DEFAULT false,
  plan_type   TEXT CHECK (plan_type IN ('free', 'basic', 'premium')),
  monthly_fee DECIMAL(10,2),
  stripe_subscription_id TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
```

## RLS Policies

Every user-owned table has RLS enabled with the following pattern:

```sql
ALTER TABLE [table_name] ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can read own data"
  ON [table_name] FOR SELECT
  USING (auth.uid() = (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));

-- Users can insert their own data
CREATE POLICY "Users can insert own data"
  ON [table_name] FOR INSERT
  WITH CHECK (auth.uid() = (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));

-- Users can update their own data
CREATE POLICY "Users can update own data"
  ON [table_name] FOR UPDATE
  USING (auth.uid() = (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));
```

### Special RLS Rules

**users table** — All authenticated users can read basic profile info (name, photo, tags, distance, trust score) but NOT phone number or auth_user_id.

**matches table** — Users can only see matches they are part of (initiator OR recipient).

**messages table** — Users can only read messages in matches they belong to.

**hangouts table** — Users can only see hangouts they participate in.

**ratings table** — Users can see ratings they gave/received. Anonymous aggregate visible to others.

## Index Strategy

| Table | Index | Reason |
|---|---|---|
| users | `idx_users_auth_user_id` | Every request needs auth lookup |
| users | `idx_users_is_online` | Filtering nearby active users |
| users | `idx_users_season_points` | Leaderboard queries |
| matches | `idx_matches_recipient` | User sees pending matches |
| matches | `idx_matches_status` | Filtering active vs completed |
| messages | `idx_messages_match_id` | Chat history queries |
| hangouts | `idx_hangouts_status` | Active hangout filter |
| points_history | `idx_points_history_user_id` | User points display |
| points_history | `idx_points_history_created_at` | Time-based queries |
| places | `idx_places_location` | Nearby place discovery |
| user_reports | `idx_user_reports_reported` | Moderation queries |

## Backup Strategy

- Daily automated backups via Supabase
- Point-in-time recovery enabled (7-day window)
- Export schema to `supabase/migrations/` for version control
- Seed data in `supabase/seed.sql` for development
