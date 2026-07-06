# Gamification Audit

## Sources Consulted

- `docs/FEATURE_LIST.md` — MVP / Phase 1A / 1B / 1C feature breakdown
- `docs/PRODUCT_REQUIREMENTS.md` — FR6 Gamification requirements
- `docs/VISION.md` — Strategic pillar: Habit Engine
- `docs/API.md` — Documented API endpoints
- `docs/COMPONENT_LIBRARY.md` — Documented UI components
- `docs/DATABASE.md` — Database schema
- `supabase/migrations/001_initial_schema.sql` — DDL
- `supabase/migrations/002_rls_storage_indexes.sql` — RLS + RPCs
- `types/supabase.ts` — TypeScript Database types
- `types/index.ts` — Frontend types
- `lib/gamification/engine.ts` — Points calculation engine
- `lib/constants.ts` — Game constants
- `actions/gamification.ts` — Server actions
- All frontend pages under `app/(dashboard)/` — UI

---

## Feature Status

### MVP (Phase 1A — Required Complete)

| Feature | Status | What Exists | What's Missing | Priority |
|---|---|---|---|---|
| Points engine (WHO × WHERE × HOW LONG) | ✅ Complete | `engine.ts`, `constants.ts`, `award_hangout_points` RPC, `points_history` table | Nothing | — |
| Points history on profile | ✅ Complete | `getPointsHistory()` action, DB persistence | Nothing | — |
| Points awarded after rated hangout | ❌ Missing | `awardHangoutPoints()` action exists but is never called | No trigger from rating flow → points award | Critical |
| Weekly streak tracking | 🟡 Partial | `current_streak`/`longest_streak` on `users`, `streaks` table, `getCurrentStreak()` action | No RPC to increment streak on verified hangout; no cron/reset logic; getCurrentStreak() falls back to `current_streak` field only | High |
| Season rank | 🟡 Partial | `season_points`/`season_rank` on `users`, `seasons` table, `getSeasonDates()` | `season_rank` never calculated; no season reset cron; hardcoded "Season 1 · 2026" in UI | High |
| Leaderboard | ✅ Complete | `/leaderboard` page, `getLeaderboard()` action, top-50 query | No season-end display, no "weeks remaining" from real season dates | Low |
| Post-hangout rating → points award pipeline | ❌ Missing | `awardHangoutPoints` RPC, `ratings` table | No integration between rating submission and points award | Critical |

### Phase 1B (Should Have Schema, Partial UI)

| Feature | Status | What Exists | What's Missing | Priority |
|---|---|---|---|---|
| Skin discovery system | 🟡 Partial | `skins`/`skin_collections`/`places` tables, `/discover` page | No RPC to award skin on place visit; no discovery trigger | High |
| Weekly quests | 🟡 Partial | `quests`/`quest_progress` tables, RLS | No quest page/UI, no quest generation action, no quest progress tracking call | High |
| API routes for gamification | ❌ Missing | Directory stubs exist (empty) | `GET /api/gamification/points`, `GET /api/gamification/streaks`, `GET /api/gamification/skins`, `GET /api/gamification/quests` all empty | High |

### Phase 1C (Schema-Only, Not Expected Complete)

| Feature | Status | Notes |
|---|---|---|
| Skin mastery (3 levels) | 🟡 Schema | DB has `level` column; upgrade mechanism not implemented |
| Ultra-rare skin drops | 🟡 Schema | DB supports ultra_rare; no drop logic |
| Weekly quest generation engine | 🟡 Schema | Envisioned but marked Phase 1C; static quest generation acceptable |
| Season rewards | 🟡 Schema | No reward distribution logic |

### UI Components (from COMPONENT_LIBRARY.md)

| Component | Status | Notes |
|---|---|---|
| PointsDisplay | ❌ Missing | Component library documents it but it doesn't exist |
| StreakIndicator | ❌ Missing | Component library documents it but it doesn't exist |
| SeasonRank | ❌ Missing | Component library documents it but it doesn't exist |
| SkinCard | ❌ Missing | Logic inline in discover page |
| SkinCollectionGrid | ❌ Missing | Logic inline in discover page |
| QuestCard | ❌ Missing | Component library documents it but it doesn't exist |
| LeaderboardRow | ❌ Missing | Logic inline in leaderboard page |

---

## Gap Summary

### Critical Gaps (Blocking MVP completion)
1. Points never awarded after a hangout — no pipeline from rating → `awardHangoutPoints()`
2. Streak never incremented — no RPC or action to update `streaks` table on verified hangout
3. `season_rank` never calculated — no query or RPC to assign ranks based on `season_points`

### High Gaps
4. Gamification API routes are empty stubs
5. No quest UI or quest tracking
6. No reusable gamification components (PointsDisplay, StreakIndicator, QuestCard)
7. Skin discovery has no backend trigger
8. Missing `quests` RLS policies in migration 002

### Low Gaps
9. Leaderboard uses hardcoded season text instead of `getSeasonDates()`
10. `getCurrentStreak()` no longer queries `streaks` table (type issue)
11. No anti-cheat validation on points (single-hangout cap, rate limit)
