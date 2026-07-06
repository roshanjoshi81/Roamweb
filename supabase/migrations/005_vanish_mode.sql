-- Vanish mode: disappearing messages
ALTER TABLE messages ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

ALTER TABLE matches ADD COLUMN IF NOT EXISTS vanish_mode BOOLEAN DEFAULT false;

ALTER TABLE matches ADD COLUMN IF NOT EXISTS vanish_timer INTERVAL DEFAULT INTERVAL '1 hour';
