# Stage 1 — Market Researcher [2026-07-03]

### A01: Youth Gig-Work Leisure Value
- **Claim:** Value of youth leisure time hourly wage equivalent is $1.00/hour.
- **Section:** Section 1: The Problem (Beneath the Surface)
- **Risk if wrong:** Overestimates the total societal value leak calculated in the problem section if wages are lower.
- **Status:** ⬜ Unvalidated

### A02: Urban Addressable Density Filter
- **Claim:** Urban / addressable density reduces target youth to 35% of the total smartphone active population.
- **Section:** Section 3: TAM / SAM / SOM with Fermi Math (TAM)
- **Risk if wrong:** If youth are more spread out in rural areas, the addressable base for proximity-based matching decreases significantly, reducing local ad potential.
- **Status:** ⬜ Unvalidated

### A03: Weighted Ad-Revenue and Merchant Referral ARPU
- **Claim:** Blended national ARPU is $1.44/user/year (India: $1.50, Nepal: $0.75).
- **Section:** Section 3: TAM / SAM / SOM with Fermi Math (TAM)
- **Risk if wrong:** Overestimates financial viability if local cafes and shops are not willing to pay referral/listing fees.
- **Status:** ⬜ Unvalidated

### A04: Metropolitan Top 8 Metros Youth Population Share
- **Claim:** India's top 8 metros have ~30.03M youth in the 14–28 age bracket.
- **Section:** Section 3: TAM / SAM / SOM with Fermi Math (SAM)
- **Risk if wrong:** If the actual youth cohort is smaller, the addressable pool in launch cities decreases.
- **Status:** ⬜ Unvalidated

### A05: Campus Target Core Demographics Ratio
- **Claim:** College students and young professionals represent 60% of target metropolitan youth.
- **Section:** Section 3: TAM / SAM / SOM with Fermi Math (SAM)
- **Risk if wrong:** A lower share reduces target cluster density, which is critical for spontaneous meetups.
- **Status:** ⬜ Unvalidated

### A06: Blended Metropolitan ARPU
- **Claim:** Blended metropolitan ARPU is $1.92/user/year (India: $2.00, Nepal: $0.75).
- **Section:** Section 3: TAM / SAM / SOM with Fermi Math (SAM)
- **Risk if wrong:** If Kathmandu valley local merchant monetization is lower, overall SAM values drop.
- **Status:** ⬜ Unvalidated

### A07: Local Hosting Premium Cost
- **Claim:** On-shore data privacy compliance increases server hosting costs by 30%.
- **Section:** Section 4: Macro Tailwinds and Headwinds (Headwind 1)
- **Risk if wrong:** Decreases operational profit margins if database localization costs are higher than anticipated.
- **Status:** ⬜ Unvalidated

### A08: Bluetooth LE Check-In Failure Rate
- **Claim:** Low-end Android devices experience a 15–20% proximity handshake failure rate.
- **Section:** Section 4: Macro Tailwinds and Headwinds (Headwind 3)
- **Risk if wrong:** High verification failure rates lead to customer support overhead and increased user churn.
- **Status:** ⬜ Unvalidated

---

# Stage 2 — Idea Validator [2026-07-03]

### A09: Coordination Time Reduction Loop
- **Claim:** Reduces spontaneous meetup coordination from 3 hours to under 10 minutes (18x speedup).
- **Section:** Section 1: Primary Value Vector (Time Asymmetry)
- **Risk if wrong:** If users find the scheduling workflow too tedious or slow, they will revert back to manual Instagram/WhatsApp coordination.
- **Status:** ⬜ Unvalidated

### A10: Merchant CAC Referral Value
- **Claim:** Blended local merchant CAC is reduced from $5.00 to under $0.50 per visitor (10x cheaper).
- **Section:** Section 1: Primary Value Vector (Cost Leadership)
- **Risk if wrong:** If local cafes and canteens do not value physical check-ins at this rate or find referral tracking too complex, they will withdraw sponsorship.
- **Status:** ⬜ Unvalidated

### A11: Swipe Fatigue Conversion
- **Claim:** Users have low switching costs from swipe-dating apps to Roam due to high swipe fatigue.
- **Section:** Section 2: Competitive Matrix
- **Risk if wrong:** If users still prefer the convenience of in-app messaging over physical meetups, onboarding conversion will drop.
- **Status:** ⬜ Unvalidated

### A12: Proximity Verification Device Failure Rate
- **Claim:** 15–20% check-in failure rate due to Bluetooth and GPS issues on budget student phones.
- **Section:** Section 4: Pre-Mortem (Failure Mode 3)
- **Risk if wrong:** Causes high drop-off and frustration if fallback manual QR codes are not widely supported or adopted.
- **Status:** ⬜ Unvalidated

---

# Stage 3 — Workflow Generator [2026-07-03]

### A13: Spontaneous Coordination Time Limits
- **Claim:** Users can consistently coordinate meeting times/places within the 10-message chat limit.
- **Section:** Section 3: End-to-End User Journeys (Journey 1)
- **Risk if wrong:** If users fail to coordinate within the limit, they will feel restricted and abandon the app, or attempt to bypass the platform parameters.
- **Status:** ⬜ Unvalidated

### A14: Student Gig-Work Hourly Value
- **Claim:** Student gig-work leisure value equivalent is $1.00/hour in target campus nodes.
- **Section:** Section 2: Design Token Library (Color Token Justification)
- **Risk if wrong:** If actual student leisure value is much higher, the perceived societal time-coordination value leak will be larger.
- **Status:** ⬜ Unvalidated

### A15: Bluetooth LE Verification Failure
- **Claim:** Bluetooth LE on budget devices has a 15–20% verification check failure rate.
- **Section:** Section 6: Interaction Specs (Hangout Verification Check)
- **Risk if wrong:** Higher failure rate results in check-in verification blockages and demands heavy rely-on-QR-code support.
- **Status:** ⬜ Unvalidated

### A16: Onboarding Progress Persistence
- **Claim:** Local storage state re-hydration prevents user acquisition leakage on page refresh mid-form.
- **Section:** Section 7: Maker-Checker Audit Log
- **Risk if wrong:** If browser permissions block storage, users will lose onboarding progress and churn.
- **Status:** ⬜ Unvalidated

---

# Stage 5 — Build Planner [2026-07-05]

### A17: Local Emulation Parity
- **Claim:** The local Supabase emulator has complete parity with the production cloud database instance.
- **Section:** Phase 1: Environment and Scaffolding
- **Risk if wrong:** Code may fail in production after passing local checks if database schemas/RLS behave differently.
- **Status:** ⬜ Unvalidated

### A18: Browser Native Video Encoding
- **Claim:** Antigravity's native browser tool records WebP video without introducing frame drop latency.
- **Section:** Browser Tool Verification Protocol
- **Risk if wrong:** Video artifacts fail to record or drop critical frames during complex E2E tests.
- **Status:** ⬜ Unvalidated
