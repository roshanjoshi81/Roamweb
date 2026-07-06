# Product Requirements Document

## Overview

Roam is a mobile-first web application that connects verified real people near each other who are free right now and want to meet in real life. It targets students and young professionals in Kathmandu who experience urban loneliness despite being surrounded by thousands of people daily.

## Problem Statement

Existing apps only connect you to people you already know (WhatsApp/Instagram), are not real-time (Facebook Groups), are romantic-only (Tinder/Bumble), or require scheduled events (Meetup). No app owns the moment: "I am free right now. Who else is free near me?"

## Target Users

- Students living away from home in Kathmandu (primary)
- Young professionals new to the city (secondary)
- Anyone experiencing urban loneliness (tertiary)

## Geographic Scope (Phase 1)

- Month 1–3: Single campus (Pulchowk Engineering or Tribhuvan University)
- Month 3–6: One city area (Baneshwor, Koteshwor, Jhamsikhel)
- Month 6–12: All of Kathmandu

## User Personas

See [USER_PERSONAS.md](./USER_PERSONAS.md) for detailed profiles.

## Functional Requirements

### FR1 — Sign Up & Verification

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR1.1 | User can sign up with phone number + OTP | P0 | OTP sent to valid Nepali phone number; 6-digit code verified |
| FR1.2 | User must complete live selfie verification | P0 | Webcam captures user; user must blink/smile; anti-spoofing check passes |
| FR1.3 | User selects 3 interest tags | P0 | At least 1 tag required; max 3; from predefined list |
| FR1.4 | User selects hangout style (shy/open) | P0 | Sets default connection mode (targeted/open/broadcast) |

### FR2 — Nearby People Feed

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR2.1 | User sees nearby active profiles on map/list | P0 | Shows profiles within 2km radius; green pulse if free right now |
| FR2.2 | Profile cards show photo, first name, tags, distance | P0 | Distance shown as "Nearby / 5 min / 10 min"; never exact GPS |
| FR2.3 | User can filter by interest tag | P1 | Filter chips for each tag category |

### FR3 — Connection Modes

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR3.1 | Targeted mode: user selects specific person, both must confirm | P0 | Mutual opt-in required; neither knows the other reached out first |
| FR3.2 | Open Status: user sets themselves as "Free Right Now" | P0 | Green pulse appears; others can send request |
| FR3.3 | Broadcast mode: user posts a public hangout request | P1 | Others see it and tap "Interested"; poster chooses who to accept |

### FR4 — Chat & Meetup

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR4.1 | After match, 5–10 messages unlocked | P0 | Counter shows remaining messages; no phone/social sharing filters |
| FR4.2 | Both confirm meetup time and place | P0 | In-app selection of time and place from suggestions or custom |
| FR4.3 | Live selfie check 30 min before meetup | P0 | Both users must re-verify identity before meetup unlocks |
| FR4.4 | Hangout verification (Bluetooth + GPS + random prompt) | P0 | Both phones detect proximity; GPS matches agreed location; mid-hangout confirmation |

### FR5 — Post-Hangout

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR5.1 | Both users rate each other thumbs up/down | P0 | Rating builds trust score; optional one-line review |
| FR5.2 | Full chat unlocks permanently after successful hangout | P0 | No message limits after first verified meetup |
| FR5.3 | Points awarded based on formula | P0 | WHO × WHERE × HOW LONG multipliers applied |

### FR6 — Gamification

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR6.1 | Points calculated using WHO × WHERE × HOW LONG formula | P0 | See gamification engine spec |
| FR6.2 | Weekly streaks tracked | P0 | One verified hangout per week keeps streak alive |
| FR6.3 | Season ranks reset every 3 months | P1 | Leaderboard resets; lifetime profile persists |
| FR6.4 | Skin discovery for visiting new places | P1 | Place-type-based rarity; 3 levels (Discovered/Upgraded/Mastered) |
| FR6.5 | Weekly quests | P1 | One quest per week; bonus points + rare skin drops |

### FR7 — Shop Listings (Phase 1B+)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR7.1 | Shops can create listing pages | P2 | Name, location, photos, description |
| FR7.2 | Shops pay monthly fee for listing | P2 | Stripe integration; tiered pricing |

## Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR1 | Page load time (LCP) | < 2.5s |
| NFR2 | Time to interactive | < 3.5s |
| NFR3 | Lighthouse performance score | ≥ 90 |
| NFR4 | Lighthouse accessibility score | 100 |
| NFR5 | Lighthouse best practices | 100 |
| NFR6 | Lighthouse SEO score | ≥ 95 |
| NFR7 | Uptime | 99.9% |
| NFR8 | Concurrent users supported | 10,000 (Phase 1) |
| NFR9 | Mobile responsiveness | 375px, 768px, 1280px, 1920px |
| NFR10 | Dark mode | System-preference detected |
| NFR11 | Keyboard navigation | All interactive elements reachable |
| NFR12 | WCAG compliance | 2.1 AA minimum |

## Out of Scope (Phase 1)

- Government ID verification (Phase 2)
- Paid shop listings (Phase 1B)
- Full Kathmandu launch (Phase 1C)
- iOS/Android native apps (PWA only for Phase 1)
- In-app payments (Phase 2)
- Moderation dashboard (Phase 2)
