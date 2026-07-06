# Component Library

All UI components are built on shadcn/ui base components, customized with Roam design tokens.

## shadcn/ui Base Components

These are re-exported and customized from shadcn/ui:

| Component | File | Customizations |
|---|---|---|
| Button | `components/ui/button.tsx` | 4 variants (primary, secondary, ghost, destructive), loading state, icon support |
| Input | `components/ui/input.tsx` | Floating label variant, error state, phone number formatting |
| Card | `components/ui/card.tsx` | Hover elevation, dark mode border, profile card variant |
| Dialog | `components/ui/dialog.tsx` | Slide-up on mobile, center on desktop, backdrop blur |
| Sheet | `components/ui/sheet.tsx` | Right slide panel for settings, filters |
| Toast | `components/ui/toast.tsx` | 4 variants (success, error, warning, info), auto-dismiss, stack |
| Avatar | `components/ui/avatar.tsx` | Skeleton loading state, online indicator, fallback initials |
| Badge | `components/ui/badge.tsx` | Interest tags, skin rarity, status indicators |
| Skeleton | `components/ui/skeleton.tsx` | Shimmer animation, card skeleton variants |
| Select | `components/ui/select.tsx` | Custom styled dropdown |
| Tabs | `components/ui/tabs.tsx` | Underline style, icon support |
| Separator | `components/ui/separator.tsx` | Light/dark, with label option |

## Shared Components

### Layout
| Component | Description |
|---|---|
| `Header` | Sticky nav with logo, notifications, profile avatar. Mobile hamburger. |
| `BottomNav` | Mobile bottom navigation (Nearby, Matches, Hangouts, Profile) |
| `Sidebar` | Desktop sidebar navigation |
| `PageContainer` | Max-width wrapper with responsive padding |

### User
| Component | Description |
|---|---|
| `ProfileCard` | Photo, name, tags, distance, trust score, hangout button |
| `ProfilePhoto` | Upload/crop, carousel for multiple photos |
| `InterestTag` | Colored chip for each interest category |
| `DistanceBadge` | "Nearby / 5 min / 10 min" with icon |
| `OnlineIndicator` | Green pulse animation for "Free Right Now" |
| `TrustScore` | Star rating display |

### Connection
| Component | Description |
|---|---|
| `HangoutButton` | Context-aware: "Hangout" / "Pending" / "Matched" / "Chat" |
| `ConnectionModeSelector` | Targeted / Open Status / Broadcast mode toggle |
| `MatchCard` | Match info with mutual interests |
| `BroadcastPost` | Public hangout request card |
| `InterestedList` | List of users who expressed interest in a broadcast |

### Chat
| Component | Description |
|---|---|
| `ChatBubble` | Sent/received with read status |
| `MessageCounter` | "5 messages remaining" indicator |
| `ChatInput` | With sharing filters (blocked patterns) |
| `MeetupSuggestion` | Pre-built meetup time/place selector |

### Hangout
| Component | Description |
|---|---|
| `HangoutCard` | Time, place, status, verification steps |
| `VerificationStep` | Single step in the verification flow (selfie, QR, location) |
| `RatingPrompt` | Thumbs up/down with optional review |
| `HangoutTimeline` | Visual timeline of the hangout lifecycle |

### Gamification
| Component | Description |
|---|---|
| `PointsDisplay` | Points with multiplier breakdown |
| `StreakIndicator` | Weekly streak with flame icon and days count |
| `SeasonRank` | Rank number with progress bar |
| `SkinCard` | Skin display with rarity color, level, progress |
| `SkinCollectionGrid` | Grid of all skins organized by rarity |
| `QuestCard` | Quest with progress bar and reward info |
| `LeaderboardRow` | User rank with points and hangout count |

### Onboarding
| Component | Description |
|---|---|
| `PhoneInput` | Country code + phone number with validation |
| `OTPInput` | 6-digit code input |
| `SelfieCapture` | Webcam capture with blink detection |
| `InterestSelector` | Grid of interest tags, max 3 selection |
| `StyleSelector` | 3-mode selection with description |
| `OnboardingProgress` | Step indicator (1–5) |

### Feedback
| Component | Description |
|---|---|
| `Toast` | Success/error/warning/info notifications |
| `EmptyState` | Illustration + message + CTA for empty feeds |
| `ErrorState` | Friendly error with retry button |
| `LoadingSkeleton` | Per-component skeleton loaders |
| `ConfirmDialog` | "Are you sure?" with optional details |
| `ReportDialog` | Report user with category selection |
