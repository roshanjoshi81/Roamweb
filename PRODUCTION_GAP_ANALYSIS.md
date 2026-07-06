# Production Gap Analysis — Roam

## Production Readiness Score: **2/10**

Generated: June 2026

---

## Critical Issues (Must Fix Before Opening to Users)

| # | Issue | File(s) | Risk |
|---|---|---|---|
| C1 | **Registration data flow broken** — frontend sends interest IDs but API expects labels; zero `user_interests` rows inserted | `app/(auth)/style/page.tsx:50`, `app/api/auth/register/route.ts:63` | Data loss |
| C2 | **getNearbyUsers is a stub** — all 3 geo parameters unused, never computes distance, returns everyone as "Nearby" | `actions/users.ts:5` | Non-functional |
| C3 | **No vitest/playwright config** — `pnpm test` crashes, CI always fails | (missing files) | Broken CI |
| C4 | **No test files exist** — zero coverage across 22+ pages and actions | `tests/` (empty) | No regression safety |
| C5 | **CSP has `'unsafe-inline' 'unsafe-eval'`** — defeats XSS protection | `next.config.ts` | Security |
| C6 | **No rate limiting** on auth endpoints — OTP brute force/abuse possible | `app/api/auth/*/route.ts` | Security |
| C7 | **OTP uses `Math.random()`** — not cryptographically secure, predictable | `lib/utils.ts:24-26` | Security |
| C8 | **sendMessage doesn't enforce message limit** — `MAX_MESSAGES_PRE_MEETUP` not checked | `actions/matches.ts:86-129` | Business logic |
| C9 | **Logout is a dead link** — navigates to `/login` without calling `supabase.auth.signOut()` | `components/dashboard-shell.tsx:76-81` | Security |
| C10 | **6+ buttons have no onClick handlers** — Hangout, I'm Free, Filters, Suggest Meetup, Join, Info | Multiple pages | UX dead ends |
| C11 | **Missing RLS policies on 10+ tables** — user_photos, user_interests, hangout_participants, points_history, streaks, skin_collections, quest_progress, places, skins, blocked_users | `supabase/migrations/001_initial_schema.sql` | Data exposure |
| C12 | **No storage bucket migration** — `selfies` bucket doesn't exist in schema | (missing migration) | Auth broken |
| C13 | **Points insert + user update not in a transaction** — data inconsistency on failure | `actions/gamification.ts:47-61` | Data integrity |
| C14 | **Missing tables in Database types** — `points_history`, `skin_collections`, `skins`, `places` cause `as any` escapes throughout codebase | `types/supabase.ts` | Type safety |
| C15 | **Missing routes: `/settings`, `/safety`, `/help`** — linked in UI, lead to 404 | (missing files) | Broken nav |
| C16 | **No security headers in middleware** — X-Content-Type-Options, X-Frame-Options not enforced at edge | `middleware.ts` | Security |
| C17 | **No CSRF protection** — cookie-based auth without anti-CSRF tokens | (missing) | Security |
| C18 | **Stale `message_num` from client-side calculation** — race condition on concurrent sends | `app/(dashboard)/matches/[matchId]/page.tsx:99` | Data bug |

## High Priority

| # | Issue | File(s) | Effort |
|---|---|---|---|
| H1 | Hardcoded distance values (`distanceMeters: 0`, `distanceLabel: "Nearby"`) in dashboard + actions | `app/dashboard/page.tsx:61-62`, `actions/users.ts:42-43` | 1h |
| H2 | `as any` type abuse in discover + profile pages — bypasses all type safety | `app/(dashboard)/discover/page.tsx`, `app/(dashboard)/profile/page.tsx` | 0.5h |
| H3 | 7 of 10 env vars are dead configuration — SDKs not installed | `.env.local`, `.env.example` | 0.5h |
| H4 | Root README is create-next-app template — doesn't describe Roam | `README.md` | 0.5h |
| H5 | No loading.tsx, error.tsx, not-found.tsx at route level | (missing files) | 0.5h |
| H6 | No real-time subscriptions for chat — messages fetched once, no WebSocket | `app/(dashboard)/matches/[matchId]/page.tsx` | 1h |
| H7 | Hardcoded skin totals (9, 7, 5, 3) should come from DB | `app/(dashboard)/discover/page.tsx:67-71` | 0.5h |
| H8 | Hardcoded leaderboard season text + countdown | `app/(dashboard)/leaderboard/page.tsx:75,105` | 0.3h |
| H9 | No user photo display — `photos: []` hardcoded despite DB query | `app/dashboard/page.tsx:59` | 0.5h |
| H10 | Blink detection mentioned in UI but not implemented | `app/(auth)/verify/page.tsx:106,127` | 2h |
| H11 | Edit Profile button disabled — no edit functionality | `app/(dashboard)/profile/page.tsx:109` | 1h |
| H12 | No vercel.json or Vercel project config | (missing file) | 0.3h |
| H13 | No sitemap.ts or robots.ts for SEO | (missing files) | 0.3h |
| H14 | No Docker setup — vendor lock-in to Vercel | (missing files) | 1h |
| H15 | No husky/lint-staged for pre-commit hooks | (missing config) | 0.5h |
| H16 | CI workflows document trufflehog, Lighthouse, E2E but don't implement them | `.github/workflows/*.yml` | 1h |
| H17 | No env validation at build/startup — crashes with confusing errors if vars missing | (missing) | 0.5h |
| H18 | No analytics provider (PostHog SDK not installed) | `package.json` | 0.5h |
| H19 | No error monitoring (Sentry SDK not installed) | `package.json` | 0.5h |
| H20 | No email provider (Resend SDK not installed) | `package.json` | 0.5h |
| H21 | No instrumentation.ts for OpenTelemetry/Sentry | (missing file) | 0.5h |

## Medium Priority

| # | Issue | File(s) |
|---|---|---|
| M1 | Pending/Active tabs in matches page don't actually filter data | `app/(dashboard)/matches/page.tsx:184-194` |
| M2 | Hardcoded season text "Season 1 · 2026" should come from DB | `app/(dashboard)/leaderboard/page.tsx:75` |
| M3 | Hangouts page queries matches instead of hangouts table | `app/(dashboard)/hangouts/upcoming/page.tsx:42-48` |
| M4 | No `engines` field in package.json | `package.json` |
| M5 | `formatDistance` unused → `getDistanceLabel` already removed but `formatDistance` also duplicate | `lib/utils.ts` |
| M6 | All interest tag arrays manually duplicated instead of deriving from constants | Multiple files |
| M7 | `sizes` prop in Avatar uses hardcoded breakpoint | `components/ui/avatar.tsx:37` |
| M8 | `next/image` with data URL in verify page | `app/(auth)/verify/page.tsx:153` |
| M9 | Toast component uses `Math.random()` for IDs | `components/ui/toast.tsx:73` |
| M10 | Toast container missing `aria-live` attributes | `components/ui/toast.tsx:84-88` |
| M11 | No `poweredByHeader: false` in next.config | `next.config.ts` |
| M12 | No server action for rate limiting — all `use server` functions are unbounded | `actions/*.ts` |
| M13 | `DuplicateKey` handling not implemented for matches (`createMatch` can create duplicates) | `actions/matches.ts:131` |
| M14 | No account deletion or data export endpoints | (missing) |
| M15 | No password reset flow (phone OTP based, not password-based, but `resetPasswordForEmail` is impossible) | (not applicable per design) |
| M16 | No PWA manifest or service worker | (missing) |
| M17 | `createMatch` doesn't validate `recipientId` exists | `actions/matches.ts:131` |
| M18 | Mode param typed as `string` instead of union type | `actions/matches.ts:131` |
| M19 | No pre-commit hooks | (missing .husky/) |
| M20 | `sharp` not in dependencies (needed for production image optimization) | `package.json` |

## Low Priority

| # | Issue | File(s) |
|---|---|---|
| L1 | `PHONE_COUNTRY_CODE` hardcoded to `"+977"` | `lib/constants.ts:6` |
| L2 | `generateOTP()` strip leads to confusion | Minor naming clarity |
| L3 | No `.nvmrc` or `.node-version` | (missing) |
| L4 | No `.prettierrc` or `.editorconfig` | (missing) |
| L5 | No `@next/bundle-analyzer` config | (missing) |
| L6 | Default Next.js SVGs in public/ not replaced | `public/*.svg` |
| L7 | favicon.ico is 25KB — should be optimized | `app/favicon.ico` |
| L8 | `earthdistance` extension unused in queries | `supabase/migrations/001_initial_schema.sql` |
| L9 | `shop_listings` table is orphaned (no app code references it) | `supabase/migrations/001_initial_schema.sql` |
| L10 | No `target="_blank"` rel="noopener noreferrer" on external links | `page.tsx` footer |
| L11 | Trust score uses Unicode ✦ character — rendering varies across OS | Multiple pages |
| L12 | ChatMessage type duplicates Message from types/index.ts | `app/(dashboard)/matches/[matchId]/page.tsx:14-19` |
| L13 | `format` script missing from package.json | `package.json` |
| L14 | No `lint:fix` script | `package.json` |
| L15 | No composite index on `messages(match_id, created_at)` | `supabase/migrations/001_initial_schema.sql` |
| L16 | Missing index on `skins.place_id` | `supabase/migrations/001_initial_schema.sql` |

---

## Execution Plan

1. Fix all **Critical** items (C1–C18) — automated
2. Fix all **High** items (H1–H21) — automated
3. Fix all **Medium** items (M1–M20) — automated
4. Fix all **Low** items (L1–L16) — automated
5. Verify: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`
6. Generate `FINAL_PRODUCTION_REPORT.md`
