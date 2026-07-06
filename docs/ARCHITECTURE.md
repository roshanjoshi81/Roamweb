# Architecture

## Stack Decision

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript strict | Best DX, SSR/SSG, Vercel-native |
| Styling | TailwindCSS + shadcn/ui + custom design tokens | Fast development, consistent design system |
| Animation | Framer Motion | Purposeful motion, accessibility-first |
| Backend | Next.js Server Actions + API Routes | No separate backend needed for Phase 1 |
| Auth | Supabase Auth (phone OTP) | Battle-tested, RLS integration, scalable |
| Database | Supabase (PostgreSQL 15) | Managed, RLS, real-time subscriptions |
| Storage | Supabase Storage | Selfie images, profile photos |
| Analytics | PostHog | Self-hostable, privacy-first |
| Error Tracking | Sentry | Industry standard, Next.js integration |
| Email | Resend + React Email | Transactional emails, beautiful templates |
| Deployment | Vercel | Zero-config Next.js deploy, edge functions |

## System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Next.js App (Vercel Edge Network)                    │  │
│  │                                                        │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐    │  │
│  │  │  App     │  │  API     │  │  Server Actions  │    │  │
│  │  │  Router  │  │  Routes  │  │  (Mutations)     │    │  │
│  │  └────┬─────┘  └────┬─────┘  └────────┬─────────┘    │  │
│  │       │              │                 │               │  │
│  └───────┼──────────────┼─────────────────┼───────────────┘  │
└──────────┼──────────────┼─────────────────┼──────────────────┘
           │              │                 │
           ▼              ▼                 ▼
┌─────────────────────────────────────────────────────────────┐
│                     Supabase Backend                         │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Auth        │  │  PostgreSQL  │  │  Storage (S3)    │  │
│  │  (Phone OTP) │  │  + RLS       │  │  (selfie photos) │  │
│  └──────────────┘  └──────┬───────┘  └──────────────────┘  │
│                           │                                  │
│                      ┌────┴─────┐                           │
│                      │  Realtime │                           │
│                      │  (Subscriptions)                     │
│                      └──────────┘                           │
└─────────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────┐
│                     Third-Party Services                     │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Resend  │  │  Sentry  │  │ PostHog  │  │  Stripe  │   │
│  │  (Email) │  │  (Errors)│  │ (Analytics)│ (Payments)│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Read (e.g., Nearby People)

```
1. Client loads /dashboard/nearby
2. Server component creates Supabase client (with session cookie)
3. Server component fetches `SELECT * FROM users WHERE is_online = true`
   with RLS restricting to authenticated query
4. Approximate distance calculated using PostGIS `earthdistance`
5. User IDs mapped to storage URLs for photos (signed URLs, 1-hour expiry)
6. Response rendered as server component with client islands for interactivity
```

### Write (e.g., Match Creation)

```
1. User clicks "Hangout" on a profile
2. Client component calls Server Action
3. Server Action:
   a. Verifies session (requireAuth)
   b. Validates input (Zod schema)
   c. Checks rate limit
   d. Inserts match record (initiator_id = current user)
   e. Returns result
4. Server Component re-renders with new state
5. Toast notification shown
```

## Authentication Flow Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Browser │     │  Next.js │     │  Supabase│     │   SMS    │
│          │     │   App    │     │   Auth   │     │ Gateway  │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                 │                 │                 │
     │  Enter phone    │                 │                 │
     │────────────────>│  send-otp       │                 │
     │                 │────────────────>│                 │
     │                 │                 │  Send SMS      │
     │                 │                 │────────────────>│
     │                 │                 │                 │
     │  Enter OTP      │                 │                 │
     │────────────────>│  verify-otp     │                 │
     │                 │────────────────>│                 │
     │                 │                 │                 │
     │                 │  Session cookie │                 │
     │                 │<────────────────│                 │
     │  Redirect to    │                 │                 │
     │  dashboard      │                 │                 │
     │<────────────────│                 │                 │
```

## API Layer Design

```
┌─────────────────────────────────────────────────────────────┐
│                      API Layer                               │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Route Groups                                          │  │
│  │                                                        │  │
│  │  /api/auth/*       → Public (rate limited)             │  │
│  │  /api/users/*      → Protected (session required)     │  │
│  │  /api/matches/*    → Protected (ownership check)      │  │
│  │  /api/hangouts/*   → Protected (participation check)  │  │
│  │  /api/gamification/* → Protected (user scope)         │  │
│  │  /api/places/*     → Protected (public data)          │  │
│  │  /api/health       → Public                           │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  All protected routes:                                       │
│  1. Check session (Supabase)                                 │
│  2. Verify ownership/participation                           │
│  3. Validate input (Zod)                                     │
│  4. Execute query (Supabase client)                          │
│  5. Return response                                          │
└─────────────────────────────────────────────────────────────┘
```

## Folder Structure

```
/
├── .github/workflows/       # CI/CD pipelines
├── app/                     # Next.js App Router
│   ├── (auth)/              # Login, register, verification
│   ├── (dashboard)/         # Main app (protected)
│   ├── api/                 # API route handlers
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── providers.tsx        # Client providers
├── components/
│   ├── ui/                  # shadcn base components
│   ├── shared/              # Reusable components
│   └── [feature]/           # Feature-specific
├── actions/                 # Server actions
├── hooks/                   # Custom React hooks
├── lib/
│   ├── supabase/            # Client, server, middleware
│   ├── validations/         # Zod schemas
│   ├── gamification/        # Points, streaks, skins logic
│   └── utils.ts             # Utilities
├── types/                   # TypeScript types
├── public/                  # Static assets
├── supabase/
│   └── migrations/          # SQL migrations
├── tests/                   # Tests
├── docs/                    # Documentation
├── .env.example             # Environment variables template
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Architecture Decision Records

### ADR-001: Server Actions over API Routes for Mutations

**Context**: Next.js offers both API Routes and Server Actions for backend logic.

**Decision**: Use Server Actions for data mutations (create match, send message, submit rating). Use API Routes for data reads (get nearby users, get places) and webhooks.

**Rationale**: Server Actions are co-located with components, provide progressive enhancement, and handle form state naturally. API Routes are better for non-form data reads and third-party webhooks.

### ADR-002: Supabase RLS over Custom Auth Middleware

**Context**: We need row-level security for user data.

**Decision**: Use Supabase RLS policies for all data access control instead of custom middleware.

**Rationale**: RLS is declarative, enforced at the database level (cannot be bypassed by client), and integrates with Supabase Auth. Custom middleware could accidentally expose data.

### ADR-003: Approximate Distance over Exact GPS

**Context**: Users need to know how far someone is without exposing exact location.

**Decision**: Store approximate location and display as "Nearby / 5 min / 10 min / 15+ min". Never expose exact GPS coordinates.

**Rationale**: Privacy-first design. Exact GPS is a safety concern (especially for women). Approximate distances are sufficient for the product's purpose.

### ADR-004: Web-First with PWA over Native Mobile

**Context**: Phase 1 launch is web-only but users primarily use mobile phones.

**Decision**: Build as a mobile-first PWA. Native apps deferred to Phase 2.

**Rationale**: Faster iteration, single codebase, no app store approval. PWA supports camera, geolocation, and push notifications. Native apps later for Bluetooth handshake improvements.
