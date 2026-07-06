-- ===== 003: Safety Features =====
-- Muted conversations, hide profile, updated report categories

-- Store conversation mute preferences
CREATE TABLE IF NOT EXISTS muted_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, match_id)
);

CREATE INDEX IF NOT EXISTS idx_muted_conversations_user ON muted_conversations(user_id);

ALTER TABLE muted_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own mutes"
  ON muted_conversations FOR ALL
  USING (auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id));

-- Add hide profile field to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS hide_profile BOOLEAN DEFAULT false;

-- Update user_reports check constraint to include all categories
ALTER TABLE user_reports DROP CONSTRAINT IF EXISTS user_reports_category_check;
ALTER TABLE user_reports ADD CONSTRAINT user_reports_category_check
  CHECK (category IN ('spam', 'fake_profile', 'harassment', 'inappropriate', 'scam', 'no_show', 'other'));
