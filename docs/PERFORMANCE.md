# Performance

## Targets

| Metric | Target | Mobile Target |
|---|---|---|
| First Contentful Paint (FCP) | < 1.5s | < 2.0s |
| Largest Contentful Paint (LCP) | < 2.0s | < 2.5s |
| Time to Interactive (TTI) | < 3.0s | < 3.5s |
| Cumulative Layout Shift (CLS) | < 0.05 | < 0.05 |
| First Input Delay (FID) | < 50ms | < 100ms |
| Lighthouse Performance | ≥ 95 | ≥ 90 |
| Lighthouse Accessibility | 100 | 100 |
| Lighthouse Best Practices | 100 | 100 |
| Lighthouse SEO | ≥ 95 | ≥ 95 |

## Optimization Strategies

### Images
- All images use `next/image` with explicit `width` and `height`
- WebP format for all photographic content
- PNG for icons and illustrations (SVG preferred)
- Lazy loading below the fold
- Responsive `sizes` attribute

### Fonts
- `next/font` for Inter (self-hosted, no external requests)
- `font-display: swap` with a small `size-adjust` to prevent layout shift
- Preload the primary font weight (400) in `<head>`

### Code Splitting
- Dynamic imports for:
  - Camera/selfie components (`@/components/shared/selfie-capture`)
  - Map component (`@/components/shared/map-view`)
  - Heavy animation components
- Route-based code splitting via Next.js App Router (automatic)

### Caching Strategy

| Resource | Cache Strategy | TTL |
|---|---|---|
| Static assets (JS, CSS) | `public, max-age=31536000, immutable` | 1 year |
| API responses | `public, max-age=60` | 60s |
| User data | `private, no-cache` | — |
| Images (storage) | `public, max-age=86400` | 1 day |

### Bundle Size Budgets

| Resource | Budget |
|---|---|
| Initial JS | < 150KB gzipped |
| Initial CSS | < 50KB gzipped |
| Total page weight | < 500KB |
| Fonts | < 30KB (subset) |

### Monitoring

- `@next/bundle-analyzer` run before every production deploy
- Lighthouse CI on every PR against staging URL
- Core Web Vitals tracked via PostHog
- Sentry Performance monitoring for slow transactions (> 1s API calls)
- Manual RUM (Real User Monitoring) via PostHog

## Database Performance

- All queries use indexes (see [DATABASE.md](./DATABASE.md))
- N+1 queries prevented via Supabase joins or batch queries
- Nearby users query uses spatial indexing (`earthdistance` module)
- Points history paginated (cursor-based)
- Chat messages limited to last 50, with cursor pagination for older
