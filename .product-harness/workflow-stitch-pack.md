# PART B: workflow-stitch-pack.md

---
## STITCH PROMPT: S01-landing — Authentication & Onboarding

PLATFORM: mobile
VIEWPORT: 360px mobile

DESIGN TOKENS (copy from Part A):
- Font: "Plus Jakarta Sans"
- Grid: 8pt
- Radius: lg (16px)
- Primary color: #10B981
- Background: #F9FAFB
- Text primary: #111827

LAYOUT:
- Main content area: Centered column flex layout. 16px horizontal padding. Safe-area top padding 24px.
- Bottom area: Sticky CTA container, 80px tall, containing verification details.

COMPONENTS ON THIS SCREEN (named, with location):
1. BrandHeader at top (centered): Large typographic display of "Roam" in primary green (#10B981), subtext "Find real friends, near you, right now."
2. PhoneInputCard at center (horizontal stack): Container card (RADIUS_LG, COLOR_SURFACE) holding country code label "+977" in gray text, input field with placeholder "98XXXXXXXX", and "Send OTP" PrimaryButton.
3. OTPVerificationGrid at center (hidden by default, overlays PhoneInputCard on code sent): Six individual numeric box cells with active green borders on active focus.
4. SelfieVerificationStep at center-bottom (conditional layout): Instructions to "Blink at the camera to verify you are human" and active circular camera preview view-window (160px diameter) with face overlay guide lines.

STATES THIS SCREEN MUST RENDER:
- Default state: PhoneInputCard showing blank phone number input, active brand headers.
- Loading state: "Send OTP" button displaying circular spinner, fields disabled.
- Error state: A red inline banner beneath input: "Invalid Nepali phone number format. Check again."
- Success state: Animated selfie captured verification, green tick showing "Identity Verified".

KEY INTERACTION:
- When user enters their phone number and taps "Send OTP", the OTP grid appears. After entering the 6-digit OTP, the app initiates the selfie verification step, then navigates to S02-dashboard.

ACCESSIBILITY MUST-HAVES:
- Minimum 4.5:1 contrast on body text.
- Focus rings on active numeric OTP cells.
- Touch targets minimum 48x48px on phone button and inputs.

OUTPUT FORMAT: Generate this screen as a single Stitch frame. Do not generate multiple variants.
---

---
## STITCH PROMPT: S02-dashboard — Proximity Dashboard

PLATFORM: mobile
VIEWPORT: 360px mobile

DESIGN TOKENS (copy from Part A):
- Font: "Plus Jakarta Sans"
- Grid: 8pt
- Radius: md (8px) / lg (16px)
- Primary color: #10B981
- Background: #F9FAFB
- Text primary: #111827

LAYOUT:
- Header: Fixed top bar, 56px tall, logo left "Roam", filter icon on right.
- Main content area: Vertical scroll list of active nearby cards. 16px margins, 12px vertical spacing between cards.
- Bottom bar: Fixed navigation tab bar containing "Nearby" (active emerald green), "Matches", "Hangouts", "Discover", and "Settings".

COMPONENTS ON THIS SCREEN (named, with location):
1. StatusPulseToggle at top (below header): High-visibility banner containing "I'm Free Right Now" text and large pulsing circular toggle button (color transitions from gray to green).
2. InterestFilterCarousel at top (below toggle): Horizontal scroll pills containing tags like "All", "Coffee Chat", "Gym Partner", "Study Session".
3. ProximityUserCard at list body: A card (radius 16px, surface white) showing user's thumbnail avatar (left), first name, distance label ("200m away"), trust score "✦ 4.8", and small tags for interests. A primary button "Hangout" sits on the right.

STATES THIS SCREEN MUST RENDER:
- Default state: Pulse toggle set to inactive, showing list of nearby users.
- Empty state: Center area displays placeholder illustration (a magnifying glass searching a local map) with text "No one is free nearby. Toggle your status to let others know you're free!"
- Loading state: Three card skeletons showing grey pulsing circles and text bars.
- Error state: Red toast banner at top: "GPS connection timed out. Showing last cached locations."

KEY INTERACTION:
- When user taps "I'm Free Right Now" toggle, it pulses green and queries the server to broadcast their location. Tapping "Hangout" on a user card opens their detailed profile (S03-profile).

ACCESSIBILITY MUST-HAVES:
- Minimum 4.5:1 contrast on all labels and tag text.
- Focus states on tab buttons.
- Target click size 48x48px on card action buttons.

OUTPUT FORMAT: Generate this screen as a single Stitch frame. Do not generate multiple variants.
---

---
## STITCH PROMPT: S03-profile — User Profile Detail

PLATFORM: mobile
VIEWPORT: 360px mobile

DESIGN TOKENS (copy from Part A):
- Font: "Plus Jakarta Sans"
- Grid: 8pt
- Radius: lg (16px)
- Primary color: #10B981
- Background: #F9FAFB
- Text primary: #111827

LAYOUT:
- Header: Fixed top bar, 56px tall, left arrow icon "Back", right "Report/Block" options.
- Main content area: Single column vertical layout. Top area houses the primary image gallery, middle houses biographical detail cards, and bottom holds the CTA banner.

COMPONENTS ON THIS SCREEN (named, with location):
1. PhotoGallery at top: Large primary verified selfie photo (square 360x360px) with small indicator dots for additional photos at bottom.
2. VerifiedBadge overlaying photo (top right): Green circular badge with checkmark "Verified Profile".
3. UserTitleBlock at mid-top: Bold heading for first name ("Diya"), age ("19"), and trust score "✦ 4.9".
4. BiographyCard at mid-section: Container card holding bio paragraphs, occupation ("Student, Fine Arts"), and list of selected interest tags.
5. HangoutRequestCTA at bottom: Fixed container holding "Send Hangout Request" PrimaryButton.

STATES THIS SCREEN MUST RENDER:
- Default state: Displays user profile, images, bio, and active "Send Hangout Request" button.
- Loading state: Profile skeleton loader with image placeholder and gray text lines.
- Success state (after request sent): "Send Hangout Request" button disables and changes text to "Request Sent (Awaiting Match)".

KEY INTERACTION:
- Tapping "Send Hangout Request" triggers a match request. If mutual, transitions immediately to S04-chat.

ACCESSIBILITY MUST-HAVES:
- High contrast on trust score label.
- Screen readers read image description matching primary photos.
- Click targets for Back and Report options are large.

OUTPUT FORMAT: Generate this screen as a single Stitch frame. Do not generate multiple variants.
---

---
## STITCH PROMPT: S04-chat — Match Chat Client

PLATFORM: mobile
VIEWPORT: 360px mobile

DESIGN TOKENS (copy from Part A):
- Font: "Plus Jakarta Sans"
- Grid: 8pt
- Radius: md (8px)
- Primary color: #10B981
- Background: #F9FAFB
- Text primary: #111827

LAYOUT:
- Header: Top bar, 56px tall, left Back button, center shows user profile thumbnail + name, right holds "Suggest Meetup" calendar button.
- Main content area: Chat message lists with date dividers.
- Bottom area: MessageInput block with sticky "Suggest Meetup" banner.

COMPONENTS ON THIS SCREEN (named, with location):
1. MessageLimitTracker at top banner (sticky below header): Small high-contrast banner displaying "7 of 10 messages remaining. Plan a meetup to unlock permanent chat."
2. MessageBubbleList at center: Left bubbles for partner (light gray background, black text), right bubbles for user (emerald green background, white text). Support text showing read/unread status.
3. SuggestMeetupCTA at bottom (above input): Actionable prompt button with icon "Suggest Meetup Time & Place".
4. MessageInput bar at bottom: Message text box with attachment clip (left) and send icon (right).

STATES THIS SCREEN MUST RENDER:
- Default state: Show list of 3-4 messages, limit tracker showing 7 messages remaining.
- Limit reached state: MessageInput bar is greyed out/disabled, showing text "Message limit reached. Tap 'Suggest Meetup' to continue."
- Loading state: Small chat bubble loaders.

KEY INTERACTION:
- Tapping "Suggest Meetup" opens a localized calendar/place picker. Once time/place are confirmed by both sides, the screen transitions to S05-hangout-verification.

ACCESSIBILITY MUST-HAVES:
- Contrast ratio 4.5:1 on green bubbles.
- Voice messaging playback buttons have screen reader label text.
- Focus outline on text input box.

OUTPUT FORMAT: Generate this screen as a single Stitch frame. Do not generate multiple variants.
---

---
## STITCH PROMPT: S05-hangout-verification — Proximity Verification

PLATFORM: mobile
VIEWPORT: 360px mobile

DESIGN TOKENS (copy from Part A):
- Font: "Plus Jakarta Sans"
- Grid: 8pt
- Radius: lg (16px)
- Primary color: #10B981
- Background: #F9FAFB
- Text primary: #111827

LAYOUT:
- Header: Fixed top bar, 56px tall, logo left, title center "Meetup Check-In".
- Main content area: Flex layout with centered verification indicators, safe-area padded.
- Bottom area: Sticky "QR Fallback" container.

COMPONENTS ON THIS SCREEN (named, with location):
1. MeetupDetailsCard at top: Card displays venue name ("Brew House Café"), matched person ("Diya"), and time.
2. VerificationCheckGrid at center: Three check rows (Bluetooth search, GPS match, Selfie verify) displaying status spinner or green check.
3. QRScanButton at bottom (sticky): Outline button "Scan Partner's QR Code" for manual verification override.

STATES THIS SCREEN MUST RENDER:
- Default state: Indicators showing "Searching for partner's phone..." and "Verifying GPS location..." spinners.
- Failed state: GPS indicator shows a red warning, surfaces "Scan Partner's QR Code" and "Show My QR Code" buttons.
- Success state: All checks showing green checkmarks, screen transitions to S06-rewards after 1.5 seconds.

KEY INTERACTION:
- Tapping "Scan Partner's QR Code" opens the camera view overlay for scanning, bypassing GPS errors.

ACCESSIBILITY MUST-HAVES:
- aria-live status alerts on check-in success/failure.
- Focus rings on QR buttons.
- Screen reader announces check-in steps as they complete.

OUTPUT FORMAT: Generate this screen as a single Stitch frame. Do not generate multiple variants.
---

---
## STITCH PROMPT: S06-rewards — Post-Hangout Rewards

PLATFORM: mobile
VIEWPORT: 360px mobile

DESIGN TOKENS (copy from Part A):
- Font: "Plus Jakarta Sans"
- Grid: 8pt
- Radius: lg (16px)
- Primary color: #10B981
- Background: #F9FAFB
- Text primary: #111827

LAYOUT:
- Main content area: Centered column flex layout. Top area holds points animation, middle holds collectible skin display, and bottom holds confirmation buttons.

COMPONENTS ON THIS SCREEN (named, with location):
1. SuccessBanner at top: Text "Hangout Completed!" in primary green, below is big numeric display of "+150 Points" in gold (#F59E0B) with floating sparkle shapes.
2. StreakTrackerCard at mid-top: Small card displaying active streak status: "Week 4 Streak Active (1.5x Multiplier)".
3. SkinDiscoveryDisplay at center: Large rectangular display of the newly unlocked site-specific skin ("Brew House Canteen Common Cup") with rarity tag ("Common") and level badge ("Discovered").
4. CloseCTA at bottom: Solid primary button "Back to Dashboard".

STATES THIS SCREEN MUST RENDER:
- Default state: Renders points animation, streak card, and discovered skin display.
- Loading state: Spinner loader on cdn image.

KEY INTERACTION:
- Tapping "Back to Dashboard" returns the user to S02-dashboard with their updated points tally and unlocked skin.

ACCESSIBILITY MUST-HAVES:
- Minimum 4.5:1 contrast on gold point values.
- Text description explaining skin details.
- Touch target minimum 48px on close button.

OUTPUT FORMAT: Generate this screen as a single Stitch frame. Do not generate multiple variants.
---
