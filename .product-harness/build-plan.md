# build-plan.md

## Phase 0: Planning Mode Kickoff

Before any code is written, the first agent runs in Antigravity Planning Mode and produces a "Build Plan Artifact" containing:

- **File structure of the project:** A comprehensive outline of every file that will exist in the `/app`, `/components`, `/hooks`, `/lib`, and `/types` directories with a one-line description of its functional purpose.
- **Dependency graph:** Map displaying how modular hooks (`hooks/use-presence.tsx`, `hooks/use-gamification.tsx`) feed into layout components and page screens.
- **Build order:** Sequential step-by-step order in which layout containers, schemas, state context providers, and child inputs get created.
- **Initial Stitch frame ingestion order:** Grouping screens by onboarding phase density (`S01-landing` first to unblock user creation, `S02-dashboard` second for active lists, and subsequent sub-pages).

- **Autonomy preset:** Confirm-Each (user reviews and approves the plan Artifact before proceeding to Phase 1).

---

## Phase 1: Environment and Scaffolding

- **Agent assigned:** AG-01 (Frontend Scaffolder)
- **Autonomy preset:** Confirm-Each for first scaffolding setup, then Auto for subsequent directory and configuration updates.

### Steps:
1. Initialize target codebase structure (checking React 19 dependencies, Next.js 16 file config, pnpm workspace mapping, lint and type-checking scripts).
2. Install external package libraries from `architecture.md` tech stack decision (Supabase JS, Zod, Playwright, Vitest, MSW, TailwindCSS).
3. Scaffold folder paths mapping to the screen inventory in `workflow-system.md` (`/verify`, `/dashboard`, `/matches`, `/matches/[matchId]`, `/rewards`, `/settings`).
4. Generate the design token mapping structure from `workflow-system.md` Section 2 as a centralized Tailwind utility override config.

- **Artifact produced:** "Scaffold Complete" containing complete directory tree output logs and a Git package.json package diff.
- **Verification:** Browser Verifier (AG-05) opens the local URL in the native browser tool, verifies localhost renders page shell boundaries, and captures a screenshot of the blank app shell. If localhost fails to compile or render, halt and escalate. [ASSUMPTION: The local Supabase emulator has complete parity with the production cloud database instance.]

---

## Phase 2: Component Implementation (Parallel)

- **Agents assigned in parallel (Manager View):**
  - **Component Builder (AG-02) in Workspace A:** Implements stateless UI elements (`StatusPulseToggle`, `ProximityUserCard`, canteens detail layout, user avatar badges) directly from Stitch frame pack specifications.
  - **State + Data Layer (AG-03) in Workspace B:** Writes schema definitions, Zod validator objects, Supabase client call hooks (`use-presence`, `use-chat`), and channel subscription setups.
- **Autonomy preset:** Auto for presentational boilerplate components; Confirm-Each for state contexts and hooks touching the database.
- **Tool budget per agent:** 20 tool calls before a forced checkpoint.

- **Artifact produced per agent:** "Components Built" manifest detailing files written, combined with screenshot artifacts displaying each custom UI component in isolation on a mock test fixture page.
- **Verification:** Browser tool loads `/dev/components` where components are rendered with test inputs. AG-05 runs a visual verification check, captures screenshots, and compares elements directly against the Stitch frame designs.

---

## Phase 3: Integration

- **Agent assigned:** AG-01 (Frontend Scaffolder returns to align components and API states)
- **Autonomy preset:** Confirm-Each.

### Steps:
1. Inject the stateless presentational components built in Phase 2 into their corresponding Next.js routes.
2. Connect state context wrappers (e.g., matching lists, presence variables) to layout wrappers.
3. Wire API database fetch handlers and WebSockets to components.
4. Verify every state boundary (default, empty lists, loading skeletons, connection errors, successfully completed check-ins) renders correctly per screen list.

- **Artifact produced:** "Integration Complete" package with high-resolution browser-tool screenshots of all 6 screens in all states.
- **Verification:** AG-05 executes local clicks in the browser tool to confirm state transitions trigger correctly without console warnings.

---

## Phase 4: Test Authoring and Execution

- **Agents assigned in parallel:**
  - **Test Author (AG-04) in Workspace C:** Writes unit test files (using Vitest) and E2E specs (using Playwright) against the requirements in `tdd.md`.
  - **Browser Verifier (AG-05) in Workspace D:** Runs test commands and drives browser testing.
- **Autonomy preset:** Auto for writing test code; Confirm-Each before launching the E2E verification suite for the first time.
- **Tool budget:** 25 calls for AG-04; 30 calls for AG-05 (due to browser tool interactions).

- **Artifact produced:**
  - **Test Author:** "Test Suite Complete" with list of written tests and a LCOV code coverage summary report.
  - **Browser Verifier:** "Test Run Report" detailing pass/fail indicators, full trace console logs, and failure-point screenshots.
- **Verification:** Verification check against coverage gates from `tdd.md` (Vitest lines >70%, MSW integrations, Axe-core checks, Lighthouse performance >80). If gates fail, write a "Coverage Gate Failure" report and pause.

---

## Phase 5: Deployment Preparation

- **Agent assigned:** AG-01 (Frontend Scaffolder)
- **Autonomy preset:** Confirm-Each.

### Steps:
1. Compile the production static build (`pnpm build`) to verify bundle compilation optimization.
2. Run Lighthouse accessibility and speed audits on the localized production server build.
3. Align deployment configs with host server (Vercel) and establish regional database settings.
4. Deploy the build to the staging URL environment.

- **Artifact produced:** "Staging Deployed" package showing production build summaries, Lighthouse target scores, deployment URLs, and screenshots of primary user flows on the staging endpoint.

---

## Circuit Breaker Rules (apply to all phases)

- **Max task retries:** 3.
- After 3 consecutive task failures, the active agent immediately stops execution, generates a "Stuck Agent" Artifact, and waits for user intervention.
- The **Stuck Agent Artifact** must contain:
  1. The exact task description the agent was trying to run.
  2. Each attempt log showing error outputs and fail modes.
  3. The agent's hypothesis regarding root causes (dependencies, RLS rules, network timeouts).
  4. One target question or prompt to help the user clear the blockage.

---

## Browser Tool Verification Protocol

For every stage producing UI elements or routes:
1. Open the URL (local or staging) in the native browser tool.
2. Emulate input: Execute matching clicks, toggle online states, input credentials.
3. Capture screen verification frames at each state transition boundary.
4. Fetch console logs to confirm zero errors or warning exceptions.
5. Capture network logs to audit request/response payloads.
6. Bundle visual and terminal assets into a "Verification Artifact" for human approval.
[ASSUMPTION: Antigravity's native browser tool records WebP video without introducing frame drop latency.]

---

## Self-Correction Loop (when tests fail or verification fails)

When a Browser Verifier or Test Author agent reports failure:
1. Load and read the fail-point log and browser screenshot files.
2. Write one clear hypothesis detailing the root issue.
3. Apply code repairs directly in target scope.
4. Execute only the failing test suite block.
5. If failure persists after 3 correction loops, activate the Circuit Breaker and escalate to user.
