# Site Map

## Route Structure

```
/                                   Landing page
├── (auth)/
│   ├── login/                      Login with phone/magic link
│   ├── register/                   Sign up (phone + OTP)
│   ├── verify/                     Live selfie verification
│   ├── interests/                  Interest tag selection
│   └── style/                      Hangout style selection
│
├── (dashboard)/
│   ├── (overview)/
│   │   └── page.tsx                Dashboard home — nearby people
│   │
│   ├── nearby/                     Nearby people feed
│   │   └── [userId]/               View specific profile
│   │
│   ├── matches/                    Your matches
│   │   └── [matchId]/              Chat with match
│   │
│   ├── hangouts/                   Your hangouts
│   │   ├── upcoming/               Upcoming hangouts
│   │   ├── past/                   Past hangouts
│   │   └── [hangoutId]/            Hangout detail / verification
│   │
│   ├── discover/                   Places & skin discovery
│   │
│   ├── profile/
│   │   ├── page.tsx                View my profile
│   │   ├── edit/                   Edit profile
│   │   ├── photos/                 Manage photos
│   │   └── settings/               App settings
│   │
│   └── leaderboard/                Season rankings
│
├── places/                         Public place discovery
│   └── [placeId]/                  Place detail
│
├── quests/                         Weekly quests
│
├── settings/
│   ├── notifications/              Notification preferences
│   ├── privacy/                    Privacy settings
│   └── account/                    Account management (delete, etc.)
│
├── safety/                         Safety guidelines & policies
│
├── help/                           Help center / FAQ
│
├── api/
│   ├── auth/                       Auth endpoints
│   │   ├── send-otp/               Send verification OTP
│   │   ├── verify-otp/             Verify OTP code
│   │   ├── verify-selfie/          Verify live selfie
│   │   └── register/               Complete registration
│   │
│   ├── users/                      User endpoints
│   │   ├── nearby/                 Get nearby users
│   │   ├── [userId]/               Get user profile
│   │   ├── [userId]/report/        Report user
│   │   └── [userId]/block/         Block user
│   │
│   ├── matches/                    Match endpoints
│   │   ├── [matchId]/messages/     Get / send messages
│   │   └── [matchId]/confirm/      Confirm meetup
│   │
│   ├── hangouts/                   Hangout endpoints
│   │   ├── [hangoutId]/verify/     Submit verification
│   │   └── [hangoutId]/rate/       Submit rating
│   │
│   ├── gamification/               Game system endpoints
│   │   ├── points/                 Get points history
│   │   ├── streaks/                Get streak info
│   │   ├── skins/                  Get skin collection
│   │   └── quests/                 Get / complete quests
│   │
│   └── health/                     Health check endpoint
│
├── robots.txt
├── sitemap.ts
└── manifest.ts                     PWA manifest
```

## Protected vs Public Routes

### Public (no auth required)
- `/` — Landing page
- `/login` — Login
- `/register` — Registration
- `/safety` — Safety page
- `/help` — Help center
- `/api/health` — Health check

### Auth Required
- All `/dashboard/*` routes
- `/matches/*`
- `/hangouts/*`
- `/profile/*`
- `/settings/*`
- `/discover/*`
- `/quests/`
- `/leaderboard/`
- All `/api/*` routes (except `/api/health`, `/api/auth/*`)
