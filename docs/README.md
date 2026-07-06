# Roam

**Find real friends, right now, near you.**

Roam is a location-based social discovery platform for Kathmandu, Nepal. It connects verified real people who are free right now and want to meet in real life. No endless chatting. No romantic-only focus. Just real friendships, one hangout at a time.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router), React 18 |
| Language | TypeScript (strict mode) |
| Styling | TailwindCSS + shadcn/ui |
| Animation | Framer Motion |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (phone OTP + magic link) |
| Storage | Supabase Storage (selfies, photos) |
| Email | Resend + React Email |
| Analytics | PostHog |
| Error Tracking | Sentry |
| Deployment | Vercel (staging + production) |
| CI/CD | GitHub Actions |

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- Supabase account (free tier)
- Resend account (for emails)
- PostHog account (for analytics)
- Sentry account (for error tracking)

### Environment Setup

```bash
cp .env.example .env.local
```

Fill in all required environment variables in `.env.local`.

### Install & Run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm lint` | ESLint |
| `pnpm test` | Run all tests |
| `pnpm test:unit` | Unit tests |
| `pnpm test:e2e` | Playwright E2E tests |
| `pnpm test:e2e:ui` | Playwright UI mode |

## Project Structure

```
/           Next.js App Router pages and API routes
/components  React components (ui/, shared/, feature/)
/actions     Server actions
/hooks       Custom React hooks
/lib         Utilities, clients, validations
/types       TypeScript type definitions
/styles      Global styles and design tokens
/tests       Unit, integration, and E2E tests
/docs        All project documentation
```

## Documentation

All project documentation lives in `/docs`:

- [VISION.md](./VISION.md) — Product vision and north star metric
- [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) — Full PRD
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture
- [DATABASE.md](./DATABASE.md) — Schema and RLS policies
- [API.md](./API.md) — API reference
- [SECURITY.md](./SECURITY.md) — Threat model and mitigations
- [CONTRIBUTING.md](./CONTRIBUTING.md) — Contributor guide

See the full list in the [docs directory](./).

## License

Private — All rights reserved. Roam Inc., 2026.
