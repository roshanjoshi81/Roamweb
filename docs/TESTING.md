# Testing Strategy

## Test Pyramid

```
        ╱  E2E   ╲          Playwright — critical user flows
       ╱──────────╲
      ╱ Integration╲        API routes, database queries, auth
     ╱──────────────╲
    ╱    Unit Tests   ╲     Utilities, server actions, Zod schemas
   ╱────────────────────╲
  ╱   Static Analysis    ╲   TypeScript, ESLint, Prettier
 ╱────────────────────────╲
```

## Unit Tests (vitest)

### Location: `tests/unit/`

### Coverage Targets
- Statements: 80%
- Branches: 75%
- Functions: 80%
- Lines: 80%

### What to Test
- All utility functions (`lib/utils.ts`, `lib/constants.ts`)
- All server actions (`actions/*.ts`)
- All Zod validation schemas (`lib/validations/*.ts`)
- Gamification engine (points calculation, streak logic)
- Security filters (message content filtering)

### Example
```typescript
import { describe, it, expect } from 'vitest'
import { calculatePoints } from '@/lib/gamification'

describe('calculatePoints', () => {
  it('gives 0 points for hangouts under 5 minutes', () => {
    expect(calculatePoints({
      is_new_person: true,
      is_new_place: true,
      duration_minutes: 3
    })).toBe(0)
  })

  it('calculates max 18x multiplier for new person + new place + 2hrs', () => {
    expect(calculatePoints({
      is_new_person: true,
      is_new_place: true,
      duration_minutes: 125
    })).toBe(18 * BASE_POINTS)
  })
})
```

## Integration Tests (vitest)

### Location: `tests/integration/`

### What to Test
- API route handlers with mocked Supabase client
- Database queries with test fixtures
- Auth middleware behavior
- RLS policy enforcement

## E2E Tests (Playwright)

### Location: `tests/e2e/`

### Critical Flows
1. **Registration flow**: Phone → OTP → Selfie → Interests → Style → Dashboard
2. **Targeted connection**: View profile → Hangout → Match → Chat → Meetup confirm
3. **Hangout verification**: Selfie check → Check-in → Confirm → Rating
4. **Gamification**: Points awarded on hangout completion, streak updated
5. **Report/Block flow**: Report user → Block user

### Configuration
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile', use: { ...devices['Pixel 5'] } },
  ],
})
```

## Accessibility Tests

### Location: `tests/accessibility/`

- axe-core run on every page
- Keyboard navigation scripts
- Color contrast verification

## Performance Tests

- Lighthouse CI run on every PR against staging URL
- Budget thresholds defined in `lighthouse-budget.json`
- Core Web Vitals monitored in production via PostHog

## CI Integration

```bash
pnpm typecheck      # Static analysis — zero errors
pnpm lint           # Style — zero warnings
pnpm test:unit      # Unit + integration — 80%+ coverage
pnpm test:e2e       # E2E — all critical flows
pnpm build          # Build must succeed
```
