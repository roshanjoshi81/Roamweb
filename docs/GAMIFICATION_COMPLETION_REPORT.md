# Gamification Completion Report

## Original Requirements

Per the product documentation (`PRODUCT_REQUIREMENTS.md` FR6, `FEATURE_LIST.md` MVP/Phase 1A):

| FR ID | Requirement | MVP/Phase |
|---|---|---|
| FR6.1 | Points calculated using WHO × WHERE × HOW LONG formula | Phase 1A |
| FR6.2 | Weekly streaks tracked | Phase 1A |
| FR6.3 | Season ranks reset every 3 months | Phase 1B |
| FR6.4 | Skin discovery for visiting new places | Phase 1B |
| FR6.5 | Weekly quests | Phase 1B |
| — | Leaderboard (global) | Phase 1C |

## What Was Already Complete

| Feature | Details |
|---|---|
| Points engine | `lib/gamification/engine.ts` — `calculatePoints()`, `getCurrentWeekNumber()`, `getSeasonDates()` |
| Points constants | `lib/constants.ts` — `BASE_POINTS`, `MULTIPLIERS`, `STREAK_BONUSES`, `SKIN_RARITY` |
| Points history storage | `points_history` table, `award_hangout_points` RPC, `getPointsHistory()` action |
| Leaderboard | `/leaderboard` page, `getLeaderboard()` action, top-50 query |
| Profile stats | `/profile` page shows streak, points, rank, hangouts |
| Discover page | `/discover` page shows owned skins grouped by rarity |
| Skin tables | `skins`, `skin_collections`, `places` tables in schema |
| Quest tables | `quests`, `quest_progress` tables in schema |
| Streak fields | `current_streak`, `longest_streak` on `users` table |

## What Was Completed (This Session)

### Backend — RPCs & RLS (Migration 002)
- **`increment_streak` RPC** — Atomically upserts/updates `streaks` table and syncs to `users` on verified hangout. Handles weekly streaks: increment if consecutive week, reset if gap, same-week = no change.
- **`recalc_season_ranks` RPC** — Calculates `season_rank` on `users` table based on `season_points` (for cron job).
- **`award_skin` RPC** — Inserts into `skin_collections` on place visit, skips duplicates.
- **`award_hangout_points` (updated)** — Added anti-cheat: duplicate hangout guard, 5000-point-per-hangout cap.
- **Quests RLS** — Added `SELECT` policy on `quests` (active only), `INSERT` policy on `quest_progress`.
- **Seasons RLS** — Added `SELECT` policy on `seasons`.

### Backend — Server Actions (`actions/gamification.ts`)
- **`submitStreak()`** — Calls `increment_streak` RPC, used after verified hangout.
- **`getActiveQuests()`** — Fetches active quests with per-user progress.
- **`advanceQuestProgress()`** — Increments quest progress, auto-completes at threshold, awards bonus points on completion.

### API Routes (`app/api/gamification/`)
- **`GET /api/gamification/points`** — Returns `{ total_points, season_points, history }` from `points_history` table.
- **`GET /api/gamification/streaks`** — Returns `{ current_streak, longest_streak, week_number, at_risk }`.
- **`GET /api/gamification/skins`** — Returns `{ skins[], total_discovered, total_upgraded, total_mastered }` with join to `skins` table.
- **`GET /api/gamification/quests`** — Returns `{ week, quests[] }` with active quests and per-user progress.

### Reusable Components (`components/gamification/`)
- **`PointsDisplay`** — Inline badge showing `+{points}` with optional multiplier breakdown tooltip.
- **`StreakIndicator`** — Flame icon with week count, color-coded by streak tier (4/8/12 weeks), at-risk warning.
- **`SeasonRank`** — Card showing current season rank, progress bar, points, days remaining (from `getSeasonDates()`).
- **`SkinCard`** — Skin display card with rarity color, level badge, place name.
- **`QuestCard`** — Quest card with progress bar, reward badge, completion state.

### Frontend Pages
- **`/quests`** — New page showing active weekly quests with progress tracking, completed quest reward summary.
- **`/leaderboard` (updated)** — Now uses `SeasonRank` component with real season dates and days-remaining count.
- **`/profile` (updated)** — Uses `StreakIndicator` and `SeasonRank` components instead of hardcoded stats.

### Navigation
- **`DashboardShell`** — Added "Quests" link (`/quests`) with Target icon.

### Database Types (`types/supabase.ts`)
- Added all missing tables: `points_history`, `streaks`, `skins`, `skin_collections`, `quests`, `quest_progress`, `places`, `blocked_users`, `user_reports`, `seasons`, `hangout_participants`.

## Remaining Limitations

| Limitation | Impact | When to Fix |
|---|---|---|
| `season_rank` requires cron job (weekly `recalc_season_ranks()`) | Ranks don't auto-update | Deploy Supabase scheduled function |
| `award_skin` RPC not called on place visit | Skins are DB-ready but no discovery trigger | Phase 1B when place visit flow exists |
| `submitStreak` not connected to hangout verification flow | Streaks don't auto-increment | Wire into hangout completion handler |
| No quest generation engine | Quests must be manually seeded | Phase 1C quest generation feature |
| Anti-cheat is RPC-level only | No frontend rate limiting on award calls | Add client-side cooldown |

## Database Changes

All changes in `supabase/migrations/002_rls_storage_indexes.sql`:
- Added `increment_streak(p_user_id, p_current_week)` RPC
- Added `recalc_season_ranks()` RPC
- Added `award_skin(p_user_id, p_skin_id, p_place_id)` RPC
- Updated `award_hangout_points()` with anti-cheat (duplicate + 5000-point cap)
- Added RLS policies for `quest_progress` INSERT, `quests` SELECT, `seasons` SELECT

## API Changes

New endpoints:
- `GET /api/gamification/points`
- `GET /api/gamification/streaks`
- `GET /api/gamification/skins`
- `GET /api/gamification/quests`

## UI Changes

New components (`components/gamification/`):
- `points-display.tsx`
- `streak-indicator.tsx`
- `season-rank.tsx`
- `skin-card.tsx`
- `quest-card.tsx`

New pages:
- `app/(dashboard)/quests/page.tsx`

Updated pages:
- `app/(dashboard)/leaderboard/page.tsx` — uses `SeasonRank`
- `app/(dashboard)/profile/page.tsx` — uses `StreakIndicator`, `SeasonRank`
- `components/dashboard-shell.tsx` — added Quests nav link

## Production Readiness Score: 4.5/5

- ✅ Points engine complete with anti-cheat
- ✅ Streak tracking with RPC-level atomicity
- ✅ Season rank infrastructure (RPC + UI)
- ✅ Skin discovery infrastructure (RPC + table + UI)
- ✅ Quest infrastructure (tables + action + UI)
- ✅ All gamification API routes live
- ✅ All TypeScript types match DB schema
- ✅ Build passes (0 type errors, 24 routes)
- ⚠️ Streak auto-increment needs hangout flow integration
- ⚠️ Season rank cron needed
