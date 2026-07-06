-- Development seed data for Roam
-- Run after migration 001

-- Seed places (Pulchowk area)
INSERT INTO places (name, category, latitude, longitude, address, skin_rarity) VALUES
  ('Pulchowk Canteen', 'cafe', 27.6789, 85.3167, 'Pulchowk Campus, Lalitpur', 'common'),
  ('Pimbahal Pond', 'landmark', 27.6750, 85.3180, 'Pimbahal, Lalitpur', 'common'),
  ('The Gym Pulchowk', 'gym', 27.6775, 85.3155, 'Near Pulchowk Gate, Lalitpur', 'uncommon'),
  ('Momo House', 'restaurant', 27.6790, 85.3170, 'Pulchowk, Lalitpur', 'common'),
  ('Rooftop Café', 'cafe', 27.6760, 85.3160, 'Jhamsikhel, Lalitpur', 'rare'),
  ('Corndog Bliss', 'restaurant', 27.6740, 85.3190, 'Jhamsikhel, Lalitpur', 'ultra_rare'),
  ('Boudhanath Stupa', 'landmark', 27.7215, 85.3620, 'Boudha, Kathmandu', 'rare'),
  ('Study Hall Library', 'study_spot', 27.6780, 85.3165, 'Pulchowk, Lalitpur', 'common');

-- Seed skins
INSERT INTO skins (name, description, place_id, rarity) VALUES
  ('Pulchowk Trail', 'Found at the campus canteen', (SELECT id FROM places WHERE name = 'Pulchowk Canteen'), 'common'),
  ('Pimbahal Sunset', 'Discovered at the historic pond', (SELECT id FROM places WHERE name = 'Pimbahal Pond'), 'common'),
  ('Iron Will', 'Earned at the gym', (SELECT id FROM places WHERE name = 'The Gym Pulchowk'), 'uncommon'),
  ('Momo Master', 'Tasted every momo on the menu', (SELECT id FROM places WHERE name = 'Momo House'), 'common'),
  ('Skyline', 'Found at the rooftop café', (SELECT id FROM places WHERE name = 'Rooftop Café'), 'rare'),
  ('Corndog King', 'The rarest skin in Kathmandu', (SELECT id FROM places WHERE name = 'Corndog Bliss'), 'ultra_rare'),
  ('Boudha Peace', 'Found at the stupa', (SELECT id FROM places WHERE name = 'Boudhanath Stupa'), 'rare'),
  ('Scholar', 'Earned at the library', (SELECT id FROM places WHERE name = 'Study Hall Library'), 'common');

-- Seed weekly quests
INSERT INTO quests (title, description, objective_type, objective_count, reward_points) VALUES
  ('New Friend, New Place', 'Meet 1 new person this week at a place you have never been', 'new_person_new_place', 1, 500),
  ('Seasonal Explorer', 'Find a seasonal place you have never visited before', 'new_place', 1, 300),
  ('Tour Guide', 'Bring a Roam friend to a place they have never been', 'bring_friend_new_place', 1, 400),
  ('Long Haul', 'Complete a hangout longer than 2 hours', 'long_hangout', 1, 600),
  ('Opposite Attract', 'Meet someone whose interests are completely different from yours', 'different_interests', 1, 500);

-- Insert current season
INSERT INTO seasons (name, start_date, end_date, is_active) VALUES
  ('Summer 2026', '2026-06-01', '2026-08-31', true);
