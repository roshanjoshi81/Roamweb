# Deployment

## Environments

| Environment | URL | Branch | Deploy Trigger |
|---|---|---|---|
| Local | `http://localhost:3000` | Any | Manual |
| Staging | `https://staging.roam.com.np` | `main` | Auto on push |
| Production | `https://roam.com.np` | `main` | Manual trigger |

## Staging Deploy (Automatic)

Triggered on every push to `main` branch.

1. GitHub Actions runs `ci.yml` pipeline:
   - TypeScript type check
   - ESLint
   - Unit + Integration tests
   - Build
   - Security audit
2. If CI passes, deploy to Vercel (Preview)
3. Smoke test (E2E critical flows)
4. Lighthouse CI audit
5. If any check fails → notification, no deploy

## Production Deploy (Manual)

Triggered via GitHub Actions workflow_dispatch with confirmation.

### Pre-Deploy Checklist
- [ ] CI passes on main
- [ ] E2E tests pass on staging
- [ ] Lighthouse scores meet budgets
- [ ] Security audit passes
- [ ] CHANGELOG.md updated
- [ ] Version bumped in `package.json`

### Production Deploy Steps
1. Run "Deploy Production" workflow
2. Type `DEPLOY` to confirm
3. Vercel deploys production
4. Health check verified (`/api/health`)
5. Sentry monitored for 30 minutes
6. Team notified

## Vercel Configuration

### Environment Variables (set in Vercel dashboard)

```
# Required
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
SENTRY_DSN=
RESEND_API_KEY=
NEXT_PUBLIC_APP_VERSION=
NEXT_PUBLIC_APP_URL=
```

### Preview Deployments
- Every PR gets a unique preview URL
- PR previews use staging Supabase database
- PR comments include preview URL

## Rollback

If a production deploy fails health check:
1. Vercel automatically rolls back to previous version
2. Sentry alert sent to team
3. Root cause investigation begins
4. Fix deployed as hotfix PR

## Monitoring

- **Sentry**: Error tracking, performance monitoring, release tracking
- **PostHog**: Product analytics, session recording, feature flags
- **Vercel Analytics**: Server-side analytics, bandwidth monitoring
- **Uptime monitoring**: Third-party service (e.g., Better Uptime)
