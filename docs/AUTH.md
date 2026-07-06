# Authentication

## Technology

Supabase Auth with the following providers:
- **Phone OTP** — Primary sign-up method
- **Magic Link** — Login for returning users (email optional, SMS-based)

## Auth Flow

### Registration

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Phone   │───>│  OTP     │───>│  Selfie  │───>│  Create  │
│  Input   │    │  Verify  │    │  Verify  │    │  Profile │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
                                                       │
                                                       ▼
                                                ┌──────────┐
                                                │  Session │
                                                │  Created │
                                                └──────────┘
```

1. User enters phone number (+977 format)
2. Supabase sends 6-digit OTP via SMS
3. User enters OTP — Supabase verifies
4. User completes live selfie verification (custom, not Supabase)
5. User fills profile (name, interests, style)
6. User record created in `users` table linked to `auth.users`
7. Session cookie set (HTTP-only)

### Login (Returning User)

1. User enters phone number
2. OTP sent via SMS
3. User enters OTP
4. Session restored
5. **No selfie required** — only on new registration and pre-meetup

### Session Management

| Property | Value |
|---|---|
| Storage | HTTP-only cookie (not localStorage) |
| Token type | JWT (Supabase `access_token` + `refresh_token`) |
| Access token TTL | 1 hour |
| Refresh token TTL | 7 days (rolling) |
| Cookie name | `sb-[project-ref]-auth-token` |
| SameSite | Lax |
| Secure | true (production) |

### Session Refresh

- Automatic refresh via Supabase client's `onAuthStateChange` listener
- Refresh triggered when access token expires (1 hour)
- On refresh failure → redirect to `/login`

## Protected Routes

Middleware checks for valid session on all protected routes:

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session && isProtectedRoute(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  return NextResponse.next()
}
```

## Server-Side Auth

Server actions and API routes verify session before any mutation:

```typescript
// lib/supabase/server.ts
export async function requireAuth() {
  const supabase = createServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session?.user) {
    throw new AuthError('Authentication required')
  }
  
  return session.user
}
```

## RLS Integration

Row Level Security policies reference `auth.uid()` to restrict data access:

```sql
CREATE POLICY "Users can view own data"
  ON users FOR SELECT
  USING (auth.uid() = auth_user_id);
```

## Rate Limiting

| Endpoint | Limit | Window |
|---|---|---|
| POST /api/auth/send-otp | 3 per phone | 15 min |
| POST /api/auth/verify-otp | 5 per phone | 15 min |
| POST /api/auth/verify-selfie | 5 per user | 60 min |

## Email Verification (Future)

When email-based auth is added, verification links will use Supabase's built-in email verification with custom email templates via Resend.
