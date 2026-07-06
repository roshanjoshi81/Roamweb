# Privacy Policy

## Data Collected

### Required for Service

| Data | Purpose | Retention |
|---|---|---|
| Phone number | Account creation, OTP verification, account recovery | Until account deletion |
| Selfie photos (signup) | Identity verification, anti-spoofing, trust system | Until account deletion |
| Selfie photos (pre-meetup) | Pre-hangout identity verification | 30 days, then deleted |
| Interest tags | Matchmaking, profile display | Until changed by user |
| Hangout style preferences | Default connection mode | Until changed by user |
| Approximate location (current) | Nearby user discovery | Not stored — ephemeral |
| Meetup location (confirmed) | Hangout verification | Stored with hangout record |
| Messages | Facilitate meetup planning | Until both users delete or account deletion |
| Ratings and reviews | Trust score calculation, community quality | Anonymous aggregate stored permanently |

### Optional Data

| Data | Purpose | Retention |
|---|---|---|
| Profile photos | Profile display | Until removed or account deletion |
| Email address | Account recovery (future) | Until account deletion |

### Automatically Collected

| Data | Purpose | Retention |
|---|---|---|
| App version | Crash analysis, feature usage | 90 days in logs |
| Device type | Optimization, debugging | 90 days in logs |
| Error events | Error tracking (Sentry) | 90 days |
| Usage events | Product analytics (PostHog) | Anonymized after 90 days |

## Data Sharing

Roam **never** sells user data. Data is shared only with:
- **Supabase** — Database and storage hosting (GDPR-compliant)
- **Vercel** — Application hosting
- **Sentry** — Error tracking (anonymized)
- **PostHog** — Product analytics (anonymized, self-hosted option)

## User Rights

| Right | Implementation |
|---|---|
| Access all data | Download from Settings → Export Data |
| Correct data | Edit profile at any time |
| Delete data | Settings → Delete Account (irreversible, 30-day grace) |
| Withdraw consent | Stop using the app; delete account |
| Port data | Export as JSON from Settings |

## Data Deletion

Upon account deletion:
1. Auth account removed (Supabase `auth.users`)
2. User profile removed from `users` table
3. All photos removed from storage
4. Messages anonymized (content removed, metadata kept for 30 days)
5. Ratings anonymized (user_id disassociated)
6. Matches and hangouts anonymized
7. Full purge after 30-day grace period

## Nepal Compliance

Roam operates under Nepal's data protection framework:
- Data stored on Supabase servers (Singapore region — closest to Nepal)
- User consent obtained at signup
- Data deletion available on request
- Contact: privacy@roam.com.np

## Children's Privacy

Roam is intended for users 18+. No data is knowingly collected from users under 13. If discovered, data will be deleted immediately.
