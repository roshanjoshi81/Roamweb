-- Chat themes
ALTER TABLE matches ADD COLUMN IF NOT EXISTS chat_theme TEXT DEFAULT 'default';
