# Security

## Threat Model

### Authentication Threats

| Threat | Severity | Mitigation |
|---|---|---|
| OTP interception | High | Time-limited OTP (5 min). Rate limited: 5 attempts per phone per 15 min |
| Selfie spoofing (photo) | High | Liveness detection (blink/smile prompt). Video capture, not still image |
| Selfie deepfake | Medium | Facial comparison with reference image. Anti-spoofing ML model |
| Session hijacking | High | HTTP-only cookies. CSRF tokens. Short session TTL (7 days) |

### Authorization Threats

| Threat | Severity | Mitigation |
|---|---|---|
| Access other user's data | High | RLS on all tables. Server-side auth check on all protected routes |
| Modify other user's matches | High | Match ownership verified server-side |
| Fake check-in | High | GPS + QR code + Bluetooth proximity + random prompt (multi-factor) |
| Rating manipulation | High | One rating per hangout. Verified hangout required |

### Data Threats

| Threat | Severity | Mitigation |
|---|---|---|
| Location tracking | High | Approximate distance only (never exact GPS). No location history stored |
| Photo scraping | Medium | Signed URLs with expiration. Auth headers required |
| Phone number exposure | High | Phone never exposed to other users. Auth_user_id abstracted |
| Message content leak | High | End-to-end encrypted in transit (HTTPS). Filtered for PII |

### Infrastructure Threats

| Threat | Severity | Mitigation |
|---|---|---|
| DDoS | Medium | Vercel edge network. Rate limiting on auth endpoints |
| SQL injection | High | Parameterized queries (PostgreSQL). Supabase client escapes inputs |
| XSS | High | React escapes output. CSP headers. No dangerouslySetInnerHTML |
| CSRF | Medium | Supabase CSRF protection. SameSite cookies |

## Security Headers

Configured in `next.config.ts`:

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(self), microphone=(), geolocation=(self)
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://*.supabase.co data:; connect-src 'self' https://*.supabase.co https://*.posthog.com; frame-src 'none'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

## Authentication Flow

See [AUTH.md](./AUTH.md) for detailed auth flow documentation.

## Data Privacy

See [PRIVACY.md](./PRIVACY.md) for data collection, retention, and deletion policies.

## OWASP Top 10 Compliance

| Category | Status | Notes |
|---|---|---|
| A1: Broken Access Control | ✅ | RLS + server-side checks |
| A2: Cryptographic Failures | ✅ | HTTPS, signed URLs, hashed passwords (Supabase) |
| A3: Injection | ✅ | Parameterized queries (Supabase client) |
| A4: Insecure Design | ✅ | Rate limiting, verification gates |
| A5: Security Misconfiguration | ✅ | Headers, CORS, environment separation |
| A6: Vulnerable Components | ✅ | pnpm audit in CI, regular updates |
| A7: Auth Failures | ✅ | Supabase Auth, OTP, session management |
| A8: Data Integrity Failures | ✅ | Signed URLs, verification checks |
| A9: Logging Failures | ✅ | Audit logs for auth + mutations |
| A10: SSRF | ✅ | Outbound requests restricted |

## Audit Logging

The following events are logged:

- User registration (phone, timestamp, IP)
- Login (method, timestamp, IP)
- Selfie verification (result, timestamp)
- Match creation (user IDs, mode, timestamp)
- Message sending (match ID, message count, timestamp)
- Hangout verification (type, result, timestamp)
- Rating submission (rater, ratee, timestamp)
- Report creation (reporter, reported, category)
- Account deletion (user ID, timestamp)

Logs stored in `audit_logs` table with append-only access.

## Incident Response

1. **Detection** — Sentry alert for error rate > 1%. PostHog for anomaly detection.
2. **Containment** — Automatic rate limiting escalation. Manual account suspension.
3. **Investigation** — Audit logs reviewed. Impact assessment.
4. **Recovery** — Rogue data purged. Affected users notified.
5. **Post-mortem** — Root cause documented. Controls updated.
