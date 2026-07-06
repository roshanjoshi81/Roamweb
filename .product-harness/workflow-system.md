# PART A: workflow-system.md

## 1. Product Persona
- **What it is:** Roam is a proximity-based, anti-chat social facilitator that drives real-world face-to-face interactions within localized campus clusters.
- **The User Promise:** *"I opened the app when I was free between classes, and within 15 minutes I was sitting in the campus canteen sharing tea with a new verified student."*
- **What it refuses to do:** Roam refuses to support infinite, unstructured digital chatting or swipe-matching. Communication is locked behind strict boundaries (5–10 messages max before a meetup is scheduled) to ensure the platform remains a facilitator of physical connection rather than another attention-extractive app.

---

## 2. Design Token Library

```yaml
GRID_UNIT: 8px
RADIUS_SM: 4px
RADIUS_MD: 8px
RADIUS_LG: 16px
FONT_FAMILY: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif
TYPE_SCALE_BODY: 14px
TYPE_SCALE_H1: 28px
TYPE_SCALE_H2: 20px
TYPE_SCALE_H3: 16px
SPACING_XS: 4px
SPACING_SM: 8px
SPACING_MD: 16px
SPACING_LG: 24px
SPACING_XL: 40px
COLOR_PRIMARY: #10B981
COLOR_SECONDARY: #F59E0B
COLOR_SURFACE: #FFFFFF
COLOR_BACKGROUND: #F9FAFB
COLOR_TEXT_PRIMARY: #111827
COLOR_TEXT_SECONDARY: #4B5563
COLOR_SUCCESS: #10B981
COLOR_WARNING: #F59E0B
COLOR_ERROR: #EF4444
```

### Color Token Justification:
- `COLOR_PRIMARY` (#10B981 - Emerald Green): Represents trust, identity verification, and local green-pulse availability, establishing a high-safety environment.
- `COLOR_SECONDARY` (#F59E0B - Amber Gold): Used for streaks, levels, and point rewards to invoke energy and gamification progression.
- `COLOR_BACKGROUND` (#F9FAFB): A clean, off-white background to maximize UI legibility in bright outdoor environments where students typically coordinate.
- `COLOR_TEXT_PRIMARY` (#111827): High-contrast slate gray ensuring WCAG AAA compliant readability.

---

## 3. End-to-End User Journeys

### Journey 1: Spontaneous Campus Connection (Aanya - Happy Path)
1. **User Intent:** Aanya has a 1-hour break between engineering classes and wants to grab tea.
2. **Screen:** `S02-dashboard`
3. **User Action:** Taps the "I'm Free Right Now" status toggle and filters by the "Coffee Chat" interest tag.
4. **System Action:** Registers status as online, queries DB for nearby active users at Pulchowk campus, and displays cards.
5. **Next State:** S02-dashboard displays Raj (200m away, "Coffee Chat" interest). Aanya taps "Hangout". Raj accepts. Match is confirmed.
6. **Screen:** `S04-chat`
7. **User Action:** Coordinates meeting location: *"Brew House Canteen in 5 mins?"* within the 10-message limit. Confirms venue and time.
8. **Screen:** `S05-hangout-verification`
9. **User Action:** Both arrive at the canteen. App runs Bluetooth LE handshake and GPS proximity check.
10. **System Action:** Confirms proximity match, prompts a random 60-second in-app check-in code, and logs successful meeting.
11. **Screen:** `S06-rewards`
12. **System Action:** Awards 100 points, updates streak, drops a "Pulchowk Canteen Common Skin", and unlocks permanent chat.

### Journey 2: Proximity Verification Failure (Raj - Unhappy Path Edge Case)
1. **User Intent:** Raj arrives at the canteen to meet Aanya, but the campus cellular network is congested, causing GPS timeouts.
2. **Screen:** `S05-hangout-verification`
3. **System Action:** Proximity GPS sync fails to verify coordinates due to slow network (3s+ latency).
4. **Next State:** Verification screen displays an alert: *"Network issues detected. Tap to show QR Code verification."*
5. **User Action:** Raj taps "Show QR Code". Aanya scans it with her camera.
6. **System Action:** Syncs the local token match, bypasses GPS check, completes verification, and opens `S06-rewards`.

---

## 4. Screen Inventory

| Screen ID | Screen Name | Purpose | States Supported | Adjacent Screens |
|---|---|---|---|---|
| `S01-landing` | Authentication & Signup | Verifies phone number + OTP, records initial live selfie check. | Default, loading, error, success | Out: `S02-dashboard` |
| `S02-dashboard` | Proximity Dashboard | Shows nearby active users, status toggle, and interest filters. | Default, empty, loading, error | In: `S01-landing`, Out: `S03-profile` |
| `S03-profile` | User Profile Detail | Shows verified status, trust score, bio, interests, and matching CTA. | Default, loading, error | In: `S02-dashboard`, Out: `S04-chat` |
| `S04-chat` | Match Chat Client | Restrained conversation screen (10-msg limit counter) with scheduling widget. | Default, loading, error | In: `S03-profile`, Out: `S05-hangout-verification` |
| `S05-hangout-verification` | Proximity Verification | Performs BT LE handshake, GPS checks, and QR fallback scanning. | Default, loading, error, success | In: `S04-chat`, Out: `S06-rewards` |
| `S06-rewards` | Post-Hangout Rewards | Displays gamified XP gains, streak updates, and skin drops. | Default, loading | In: `S05-hangout-verification`, Out: `S02-dashboard` |

---

## 5. Component Inventory

- **`StatusPulseToggle`:**
  - *Variants:* Active (pulsing green), Inactive (slate gray).
  - *Props:* `isFree: boolean`, `onToggle: function`.
  - *Used on:* `S02-dashboard`
- **`ProximityUserCard`:**
  - *Variants:* Default, Verified (shows badge).
  - *Props:* `name: string`, `trustScore: number`, `distanceLabel: string`, `interests: array`.
  - *Used on:* `S02-dashboard`
- **`MessageLimitTracker`:**
  - *Variants:* Default (>3 remaining), Critical (<=3 remaining).
  - *Props:* `messagesRemaining: number`.
  - *Used on:* `S04-chat`
- **`VerificationStatusIndicator`:**
  - *Variants:* Pending (rotating spinner), Success (green check), Failed (red warning).
  - *Props:* `type: "gps" | "bluetooth" | "facial"`, `status: string`.
  - *Used on:* `S05-hangout-verification`

---

## 6. Interaction Specs

### Instant Status Broadcast (S02-dashboard)
- **Trigger:** User taps `StatusPulseToggle` to go "Free Right Now".
- **System Response:** Optimistic UI state updates to pulsing green immediately (latency: 50ms). In background, API updates user status. If server confirms, state is locked. If server rejects/times out after 5s, revert status and show toast: *"Connection error. Please try again."*

### Hangout Verification Check (S05-hangout-verification)
- **Trigger:** Users arrive at location. System automatically initiates Bluetooth scanning and GPS verification.
- **System Response:** Show rotating status loaders for GPS and BT. Target latency for check is under 2.5 seconds.
- **Failure Mode & Recovery:** If GPS coordinates do not overlap or fail to resolve within 5 seconds, surface the "Show QR Code" button. Users manually scan code to complete handoff.

---

## 7. Maker-Checker Audit Log

- **Slow Network (3s+ TTFB):** Handled. S02-dashboard and S05-hangout-verification utilize optimistic UI states and skeleton loaders. Proximity check times out at 5s and gracefully redirects to manual offline QR code verification.
- **Upstream API Malformed JSON:** Handled. All API calls utilize Zod schema validation on payload boundaries. If validation fails, log event to telemetry and display generic recovery card: *"Unable to retrieve nearby coordinates. Tap to reload."*
- **Refresh Mid-Form:** Handled. Multi-step onboarding states (phone, OTP, photo, interests) are persisted to `localStorage` step-by-step. Refreshing the browser re-hydrates state and lands the user on their exact last step.
- **Deep Link Without Prior Context:** Handled. Middleware validates session token. If missing, redirects to `/login` and appends `redirect_to` query parameter to return on login.
- **Non-English/Emoji Inputs:** Handled. DB tables use `utf8mb4` encoding. API message input is schema-validated to strip scripts but supports all standard Unicode emoji.
- **Screen Widths Below 360px:** Handled. Layout utilizes absolute flex-wrap systems with standard Tailwind/CSS breakpoints, collapsing grid structures to vertical stacks.
- **Screen-Reader Flow:** Handled. All check-in status grids utilize `aria-live="polite"`, touch targets are minimum `48px`, and icons are decorated with `aria-label` text equivalents.
