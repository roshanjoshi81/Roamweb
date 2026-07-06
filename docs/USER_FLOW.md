# User Flows

## Flow 1: New User Onboarding

```
                    ┌──────────────┐
                    │  Landing     │
                    │  Page        │
                    └──────┬───────┘
                           │ Tap "Get Started"
                           ▼
                    ┌──────────────┐
                    │  Phone Input │
                    │  +977 XXXXX  │
                    └──────┬───────┘
                           │ Submit phone
                           ▼
                    ┌──────────────┐
                    │  OTP Verify  │
                    │  Enter 6-digit│
                    └──────┬───────┘
                           │ Verify OTP
                           ▼
                    ┌──────────────┐
                    │  Live Selfie │
                    │  Blink/Smile │
                    └──────┬───────┘
                           │ Capture & verify
                           ▼
                    ┌──────────────┐
                    │  Interests   │
                    │  Pick 3 tags │
                    └──────┬───────┘
                           │ Select & continue
                           ▼
                    ┌──────────────┐  ┌──────────────────────┐
                    │ Hangout Style│──│ Shy → Targeted mode  │
                    │              │  │ Open → Open Status   │
                    └──────┬───────┘  └──────────────────────┘
                           │ Confirm
                           ▼
                    ┌──────────────┐
                    │  Dashboard   │
                    │  Nearby Feed │
                    └──────────────┘
```

## Flow 2: Targeted Connection

```
  User A                          System                        User B
    │                               │                              │
    │  Views User B's profile       │                              │
    │──────────────────────────────>│                              │
    │                               │                              │
    │  Presses "Hangout"            │                              │
    │──────────────────────────────>│                              │
    │                               │  Pending (User A interested) │
    │                               │──────────────────────────────>│
    │                               │                              │
    │                               │  User B sees "Someone is    │
    │                               │  interested" (no name)      │
    │                               │<─────────────────────────────│
    │                               │                              │
    │                               │  User B presses "Hangout"   │
    │                               │<─────────────────────────────│
    │                               │                              │
    │  Match Confirmed!             │                              │
    │<──────────────────────────────│──────────────────────────────>│
    │                               │                              │
    │  Chat (5-10 msgs)             │                              │
    │══════════════════════════════>│<══════════════════════════════│
    │                               │                              │
    │  Confirm meetup (time+place)  │                              │
    │──────────────────────────────>│<─────────────────────────────│
    │                               │                              │
```

## Flow 3: Hangout Verification

```
                    ┌─────────────────┐
                    │  Match Created  │
                    └────────┬────────┘
                             │ T-30 min
                             ▼
                    ┌─────────────────┐
                    │  Live Selfie    │
                    │  Check (both)   │
                    └────────┬────────┘
                             │ Pass
                             ▼
                    ┌─────────────────┐
                    │  Meetup Unlocked│
                    │  (QR + location)│
                    └────────┬────────┘
                             │ Arrive at place
                             ▼
                    ┌─────────────────┐
                    │  QR Scan + GPS  │
                    │  Both verify    │
                    └────────┬────────┘
                             │ Mid-hangout (5+ min)
                             ▼
                    ┌─────────────────┐
                    │  Random Prompt  │
                    │  "Still here?"  │
                    └────────┬────────┘
                             │ Both confirm (60s)
                             ▼
                    ┌─────────────────┐
                    │  Duration Check │
                    │  (5+ min = valid)│
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Post-Hangout   │
                    │  Rate + Points  │
                    └─────────────────┘
```

## Flow 4: Open Status Mode

```
                    ┌─────────────────┐
                    │  User sets      │
                    │  "Free Right Now"│
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Green pulse    │
                    │  appears on     │
                    │  profile card   │
                    └────────┬────────┘
                             │ Others see it
                             ▼
                    ┌─────────────────┐
                    │  Other user     │
                    │  sends request  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  User accepts   │
                    │  or declines    │
                    ├───────┬─────────┤
                    │ Accept│ Decline │
                    └───┬───┘─────────┘
                        │
                        ▼
                  [Match flow]
```

## Flow 5: Broadcast Mode

```
                    ┌─────────────────┐
                    │  User posts:    │
                    │  "Anyone near   │
                    │  Pulchowk want  │
                    │  tea?"          │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Broadcast      │
                    │  visible to     │
                    │  nearby users   │
                    └────────┬────────┘
                             │
                    ┌────────┴────────┐
                    │  Users tap     │
                    │  "Interested"  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Poster sees    │
                    │  list of        │
                    │  interested     │
                    └────────┬────────┘
                             │
                    ┌────────┴────────┐
                    │  Poster picks   │
                    │  1+ to match   │
                    └────────┬────────┘
                             │
                         [Match flow]
```

## Flow 6: Points Calculation

```
                    ┌─────────────────┐
                    │  Hangout        │
                    │  Completed      │
                    └────────┬────────┘
                             │
                             ▼
              ┌──────────────────────────────┐
              │  WHO multiplier:             │
              │  New person      → 3x        │
              │  Met 1-5 times   → 2x        │
              │  Met 5+ times    → 0.5x      │
              └──────────────┬───────────────┘
                             │
                             ▼
              ┌──────────────────────────────┐
              │  WHERE multiplier:           │
              │  New place       → 2x        │
              │  Been before     → 1x        │
              └──────────────┬───────────────┘
                             │
                             ▼
              ┌──────────────────────────────┐
              │  HOW LONG multiplier:        │
              │  <5 min          → 0 (void)  │
              │  5-30 min        → 1x        │
              │  30 min-2 hrs    → 2x        │
              │  2+ hrs          → 3x        │
              └──────────────┬───────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Total Points   │
                    │  = Base × WHO   │
                    │    × WHERE ×    │
                    │    HOW LONG     │
                    └─────────────────┘
```
