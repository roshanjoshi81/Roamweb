# DevOps

## CI/CD Pipeline

### GitHub Actions Workflows

#### `ci.yml` — Pull Request Quality Check

```yaml
name: CI
on: [pull_request]
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test:unit --coverage
      - run: pnpm build
      - run: pnpm audit --audit-level=high
      - uses: trufflesecurity/trufflehog@main
```

#### `staging-deploy.yml` — Auto-deploy on main push

```yaml
name: Deploy Staging
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: vercel deploy --token=$VERCEL_TOKEN
      - run: pnpm test:e2e --project=chromium
      - uses: treosh/lighthouse-ci-action@v11
```

#### `production.yml` — Manual production deploy

```yaml
name: Deploy Production
on:
  workflow_dispatch:
    inputs:
      confirm:
        description: 'Type DEPLOY to confirm'
        required: true
jobs:
  deploy:
    if: github.event.inputs.confirm == 'DEPLOY'
    runs-on: ubuntu-latest
    steps:
      - run: vercel deploy --prod --token=$VERCEL_TOKEN
      - run: curl -f ${{ env.PRODUCTION_URL }}/api/health
```

## Environment Strategy

### Environment Variables

| Variable | Local | Staging | Production | Client-Safe |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local` | Vercel | Vercel | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local` | Vercel | Vercel | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | `.env.local` | Vercel | Vercel | ❌ |
| `NEXT_PUBLIC_POSTHOG_KEY` | `.env.local` | Vercel | Vercel | ✅ |
| `SENTRY_DSN` | `.env.local` | Vercel | Vercel | ❌ |
| `RESEND_API_KEY` | `.env.local` | Vercel | Vercel | ❌ |

### `.env.example` Documents All Variables
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Auth
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=your-posthog-key
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Resend
RESEND_API_KEY=re_xxxxx

# Sentry
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
SENTRY_ORG=roam
SENTRY_PROJECT=roam-web

# App
NEXT_PUBLIC_APP_VERSION=0.1.0
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Secrets Management

- **No secrets in committed code** (pre-commit hook + CI scan)
- **Vercel environment variables** per environment (production, preview, development)
- **Supabase secrets** managed in Supabase dashboard
- **`.env.local`** in `.gitignore` (never committed)

## Monitoring & Alerting

| Tool | Purpose | Alert Threshold |
|---|---|---|
| Sentry | Error tracking | Error rate > 1% in 5 min |
| PostHog | Product analytics | Anomalous event drop > 20% |
| Vercel | Server analytics | 5xx rate > 1% |
| Uptime monitor | Availability | 2 consecutive failures |

## Backup

- Daily Supabase backups automated
- Point-in-time recovery: 7-day window
- Migration files in `supabase/migrations/` version-controlled
- Seed data in `supabase/seed.sql`
