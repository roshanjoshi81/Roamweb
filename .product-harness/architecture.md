# FILE 1: architecture.md

## Tech Stack Decision
- **Frontend framework:** Next.js 16 (App Router) + React 19. Trade-off: Delivers high performance and built-in edge routing, but introduces hydration mismatches for stateful elements (like localStorage theme-toggles).
- **State management:** React Context API + custom hooks. Trade-off: Simple to scale without boilerplate, but risks unnecessary sub-tree re-renders if state is combined poorly.
- **Styling:** TailwindCSS. Trade-off: Rapid component development, but can lead to unreadable inline utility classes.
- **Backend:** Supabase Go-client (SSR). Trade-off: Instant authentication and edge deployment, but creates vendor lock-in to Supabase hosting and infrastructure.
- **Data store:** PostgreSQL (Supabase). Trade-off: Built-in earthdistance and cube support for geo-proximity calculations, but requires careful index design.
- **Hosting:** Vercel (Production) / Supabase local emulator (Development). Trade-off: Seamless serverless scaling, but local setup of auth/realtime services can be complex.

---

## Data Model

### User Entity (Schema.org: Person)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "User",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "phone": { "type": "string", "pattern": "^\\+977\\d{10}$" },
    "first_name": { "type": "string", "minLength": 1, "maxLength": 50 },
    "hangout_style": { "type": "string", "enum": ["targeted", "open", "broadcast"] },
    "trust_score": { "type": "number", "minimum": 0, "maximum": 5.0 },
    "total_hangouts": { "type": "integer", "minimum": 0 },
    "current_streak": { "type": "integer", "minimum": 0 },
    "season_points": { "type": "integer", "minimum": 0 },
    "onboarding_step": { "type": "integer", "minimum": 1, "maximum": 5 },
    "is_online": { "type": "boolean" },
    "hide_profile": { "type": "boolean" }
  },
  "required": ["id", "phone", "first_name", "hangout_style", "trust_score", "onboarding_step"]
}
```

### Place Entity (Schema.org: Place)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Place",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "name": { "type": "string", "minLength": 2 },
    "category": { "type": "string", "enum": ["cafe", "restaurant", "park", "gym", "bar", "study_spot", "landmark", "other"] },
    "latitude": { "type": "number", "minimum": -90.0, "maximum": 90.0 },
    "longitude": { "type": "number", "minimum": -180.0, "maximum": 180.0 },
    "address": { "type": "string" },
    "skin_rarity": { "type": "string", "enum": ["common", "uncommon", "rare", "ultra_rare"] }
  },
  "required": ["id", "name", "category", "latitude", "longitude", "address"]
}
```

### Hangout Entity (Schema.org: Event)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Hangout",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "match_id": { "type": "string", "format": "uuid" },
    "place_id": { "type": "string", "format": "uuid" },
    "scheduled_at": { "type": "string", "format": "date-time" },
    "status": { "type": "string", "enum": ["scheduled", "selfie_pending", "selfie_verified", "in_progress", "verified", "cancelled", "no_show"] },
    "duration_minutes": { "type": "integer", "minimum": 0, "nullable": true }
  },
  "required": ["id", "match_id", "place_id", "scheduled_at", "status"]
}
```

---

## Antigravity Manager Topology

### Workspace 1: `frontend-core`
- **Agent Assigned:** AG-01 (Frontend Scaffolder)
- **Dependencies:** None.
- **Estimated Artifact Count:** 3 (Framework scaffolding plan, routing file tree structure, layout shell diff).

### Workspace 2: `ui-components`
- **Agent Assigned:** AG-02 (Component Builder)
- **Dependencies:** `frontend-core`.
- **Estimated Artifact Count:** 4 (Design tokens JSON, reusable buttons diff, profile cards diff, status pulse toggle diff).

### Workspace 3: `data-state`
- **Agent Assigned:** AG-03 (State & Data Layer)
- **Dependencies:** `frontend-core`, `ui-components`.
- **Estimated Artifact Count:** 5 (Zod schema validations, Supabase API Client wrappers, state store context, chat room websocket subscriptions).

### Workspace 4: `tests-suite`
- **Agent Assigned:** AG-04 (Test Author)
- **Dependencies:** `data-state`.
- **Estimated Artifact Count:** 3 (Vitest unit tests suite, Playwright E2E files, MSW mock handlers).

### Workspace 5: `browser-verify`
- **Agent Assigned:** AG-05 (Browser Verifier)
- **Dependencies:** `tests-suite`.
- **Estimated Artifact Count:** 6 (Happy path flow recordings, network logs output, performance audit score, accessibility report).

---

## Orchestration DAG

```mermaid
graph TD
  User((User Input)) -->|Clicks/Text| S02_Dashboard[S02-dashboard]
  S02_Dashboard -->|Toggles Active status| AG03_DataLayer[AG-03: State & Data Layer]
  AG03_DataLayer -->|Insert user_location| SupabaseDB[(Supabase Database)]
  SupabaseDB -->|Realtime location broadcast| AG03_DataLayer
  AG03_DataLayer -->|Filtered user cards| S02_Dashboard
  S02_Dashboard -->|Triggers Hangout match| S04_Chat[S04-chat]
  S04_Chat -->|Confirm meetup place/time| S05_Verification[S05-hangout-verification]
  S05_Verification -->|Scan QR / Location Sync| AG03_DataLayer
  AG03_DataLayer -->|Award points atomic RPC| SupabaseDB
  SupabaseDB -->|Updated points & skins payload| S06_Rewards[S06-rewards]
```

---

## Integration Points

### 1. Supabase Authentication (OTP / Google OAuth)
- **Provides:** User signup, SMS verification token generation, login session cookies.
- **Failure Mode:** Network delay (SMS timeout), token expiration, OAuth redirection failure.
- **Degraded Mode:** Prompt user to resend verification code after 60s; if Google OAuth fails, display immediate fallback option for Nepali phone OTP verification.

### 2. Supabase Realtime WebSockets
- **Provides:** Instant notification triggers, message updates in matches, active user coordinate sync.
- **Failure Mode:** WebSocket disconnect on weak campus cellular networks.
- **Degraded Mode:** Fail over to HTTP polling every 10 seconds for messages, and update user status to offline locally if connection remains dead for >30 seconds.

### 3. Biometric Selfie Storage (Supabase Storage Bucket)
- **Provides:** Host file endpoints for live face verification photo uploads.
- **Failure Mode:** Upstream upload timeout, large payload rate limit checks, bucket storage overflow.
- **Degraded Mode:** Compress captured camera canvas on client-side to <500kb before sending; queue failed uploads locally, retry once network restores, or fail over to manual check-in QR code flow.
