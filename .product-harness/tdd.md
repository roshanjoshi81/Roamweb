# FILE 3: tdd.md

## Test Strategy
- **Unit tests:** Framework = Vitest. Target coverage: 70% lines, 80% on core hooks, utilities (`lib/utils.ts`, `lib/rate-limiter.ts`), and Zod schemas (`lib/validations/`).
- **Integration tests:** Framework = Vitest with MSW (Mock Service Worker). Validates state providers, database client bindings, and server route handlers.
- **End-to-end (E2E) tests:** Framework = Playwright. Executes full user journeys on Chromium and Pixel 7 viewports.
- **Accessibility tests:** Integrated Axe-core rules run during Playwright visual cycles.

---

## E2E Test Inventory

---
### TEST: Spontaneous Campus Connection Happy Path
GIVEN: Two users (Aanya and Raj) are registered, verified, and active on the Pulchowk campus node.
WHEN:
1. Aanya logs in, opens `S02-dashboard`, and toggles "I'm Free Right Now" with the "Coffee Chat" tag.
2. Raj logs in, opens `S02-dashboard`, filters by "Coffee Chat", sees Aanya's card, and clicks "Hangout".
3. Aanya receives the request on `S02-dashboard` and clicks "Accept".
4. The screen redirects to `S04-chat`. Aanya sends: *"Canteen in 5 mins?"*.
5. Raj replies: *"Omw"*. Aanya clicks "Suggest Meetup", picks "Pulchowk Canteen", 3:30 PM. Raj clicks "Confirm Meetup".
6. Meetup matches, users land on `S05-hangout-verification`. Proximity check runs successfully.
7. Redirects to `S06-rewards`. Points tally updates (+100 XP), and the "Canteen Skin" is displayed.
THEN: S06-rewards displays "+100 Points" and "Back to Dashboard" button is clickable.
ARTIFACT: Screenshot of S04-chat message bubble, video recording of full verified check-in flow.
---

---
### TEST: Hangout GPS Verification Failure Graceful Fallback
GIVEN: User Raj is in a meeting with Aanya at Brew House Café but has network issues.
WHEN:
1. Raj opens `S05-hangout-verification` to check in.
2. App runs location verification check; GPS coordinates fail to sync (timeout after 5000ms).
3. Verification screen displays a warning banner: *"GPS sync timeout. Verify via QR Code."* and reveals the QR Scan override button.
4. Raj clicks "Scan Partner's QR Code" and scans Aanya's matching device QR code.
5. System registers verification locally, bypasses GPS error state, and redirects to `S06-rewards`.
THEN: Redirects to S06-rewards successfully, bypasses coordinates mismatch, and awards 100 points.
ARTIFACT: Screenshot of GPS Timeout Error State, screenshot of camera overlay.
---

---
### TEST: Onboarding Refresh Mid-Form Re-Hydration
GIVEN: User is completing phone OTP verification on `S01-landing`.
WHEN:
1. User enters phone, receives OTP code, and types 4 digits into the input cells.
2. User refreshes the browser page.
3. The page reloads.
THEN: The input cells restore the previously typed 4 digits and keep the OTP session active, retrieved from `localStorage`.
ARTIFACT: Browser log output showing re-hydrated state.
---

---
### TEST: Accessibility Audit (Axe-Core)
GIVEN: User lands on any interactive screen (S02-dashboard, S04-chat, S05-hangout-verification).
WHEN: Playwright runs Axe-core engine check on the DOM element.
THEN: Returns zero critical violations on color contrast, aria-labels, focus indicators, and touch sizes.
ARTIFACT: JSON accessibility audit report.
---

---

## Integration Test Inventory

---
### INTEGRATION TEST: Send OTP API Handler
- **Scope:** API route `POST /api/auth/send-otp` -> Supabase Client interaction.
- **GIVEN:** MSW mocks Supabase auth API returning 200 OK.
- **WHEN:** API receives payload `{ "phone": "+9779841234567" }`.
- **THEN:** Returns status 200 with `{ "success": true, "message": "OTP sent" }`.
- **FAILURE CASE:** MSW returns 500 Server Error -> API returns 500 with `{ "error": { "code": "AUTH_ERROR", "message": "Failed to send verification code." } }`.
---

---
### INTEGRATION TEST: Verified Hangout Points Award
- **Scope:** Database RPC call `award_hangout_points` -> Postgres execution.
- **GIVEN:** User has `season_points = 500`, and matches table lists completed hangout match.
- **WHEN:** RPC is called with user ID, hangout ID, points = 100.
- **THEN:** Database atomically inserts a row into `points_history` and updates `users.season_points = 600`.
- **FAILURE CASE (Anti-Cheat):** RPC is called again with the same hangout ID -> Throws error: *"Points already awarded for this hangout"*, rolls back transaction.
---

---
### INTEGRATION TEST: API Route Rate Limiter
- **Scope:** Rate limiter middleware mapping to `/api/auth/*` endpoints.
- **GIVEN:** In-memory request Map tracks client IP.
- **WHEN:** Client IP submits 6 requests within 60 seconds to `send-otp`.
- **THEN:** 6th request is blocked, returns status 429 with `{ "error": { "code": "RATE_LIMITED", "message": "Too many requests." } }`.
---

---

## Coverage Gates

- **Unit Tests:** Line coverage must be >= 70% overall, and >= 80% on schemas, validators, and helper hooks.
- **E2E Tests:** Must pass on Chromium desktop and Pixel 7 mobile viewport emulation with zero critical failures.
- **Accessibility:** Zero Axe-core critical violations found.
- **Lighthouse Audits:** Minimum Performance score >= 80, Accessibility >= 90, and Best Practices >= 90 on all production screens.

---

## Verification by Browser Tool

The `BrowserVerifier` agent executes tests on the local Next.js build. Each visual validation step produces standard artifacts to `.product-harness/verification/`:
- `summary.json`: Pass/fail metrics for E2E tests.
- `errors/`: Screenshots of DOM status at the moment of any test failure.
- `network.log`: Network requests telemetry logging for failed calls.
- `console.log`: Chrome console error outputs.
