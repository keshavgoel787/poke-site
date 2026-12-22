# Recruiter Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Keshav's work immediately legible and easy to explore on phones and desktops without losing the handheld-game identity.

**Architecture:** Keep the two panels, data-driven roster and native dialog. Let the URL own selection, CSS own grid geometry and motion, and explicit user actions own optional analytics.

**Tech Stack:** React, TypeScript, React Router, Vite, Vitest, Testing Library, CSS, existing Umami and Vercel integrations.

**Spec:** [Approved recruiter experience](../specs/2026-12-21-recruiter-experience-design.md)

## Global Constraints

- Keep the DS font, landscape, trainer, stepped pixel art, blue selection and yellow panels. Only Experience and Projects are published, including on direct routes.
- Preserve the PDF, existing dates, professional destinations and verified facts. No GPA, invented work, visitor identifiers or unverified media.
- Normal text contrast ≥4.5:1, targets ≥44px, visible focus, natural vertical overflow, no horizontal scroll. No extra frameworks or live deployments.
- Each step below uses the named files only. Replace assertions for intentionally changed behavior, retaining regression coverage for everything else. Check staged diffs before each local commit. Exclude unrelated files.

## Review Focus

1. A denied clipboard request still exposes a selectable address (task 1).
2. An incomplete grid row never causes sideways arrow jumps (task 2).
3. Next → Back restores the original card, whereas closing a fresh deep link stays on the portfolio (task 3).
4. A late rejected play request cannot restart audio or override a newer choice (task 4).
5. On short phones controls never obscure links or the current entry, even after scrolling (task 6).

---

### Task 1: Trainer identity, professional actions and event helper

**Files:** Modify `src/profile/TrainerProfile.tsx`, `src/styles/global.css`, `src/profile/TrainerProfile.test.tsx`, `src/app/App.test.tsx`, `src/styles/global.test.ts`. Create `src/analytics/track.ts` and `src/analytics/track.test.ts`.

- [ ] Test for one h1 named Keshav Goel, role, employers, four existing destinations, a separate PDF download and copy success/denial. Test absent and throwing trackers and exact event arguments.
- [ ] Run `npm test -- src/profile src/analytics src/app src/styles`; expect missing helper and heading/action failures.
- [ ] Implement `track(event: PortfolioEvent, entryId?: string): void` with the spec's ten event names, optional Umami and only public entry IDs. Bind actions once, not during rendering. Derive the copy value from the existing mailto link; announce success or expose selectable text.
- [ ] Move the trainer label to secondary text and arrange identity, compact education/location and the disc above actions. Use 28–36px name, 14–17px actions, 120–150px mobile disc where space allows, darker ink and restrained stripes. Replace forced viewport heights with content sizing.
- [ ] Rerun the same tests; expect pass. Commit locally: `Prioritize trainer identity and professional actions`.

### Task 2: Roster results and spatial navigation

**Files:** Modify `src/data/portfolioData.ts`, `src/pc/CreatureGrid.tsx`, `src/pc/CareerPC.tsx`, `src/styles/global.css`, `src/data/portfolioData.test.ts`, `src/pc/CareerPC.test.tsx`, `src/styles/global.test.ts`.

- [ ] Assert all eight results from the spec, two awards and three exact repository URLs. Assert no completion or pressed semantics on cards, tab access, Down from AWS in both layouts, and no move from J&J into the missing cell below it.
- [ ] Run `npm test -- src/data src/pc/CareerPC src/styles`; expect missing results and incorrect focus.
- [ ] Add optional `result: string`, `award: string` and `media: {src: string; alt: string}` fields to CareerEntry, using existing link and highlight fields. Populate published entries only. Use 15–17px roles, 14–15px dates, small pixel trophies and a right chevron instead of progress decorations.
- [ ] Give each button a stable entry ID, named text and dialog semantics. Use rendered column count for arrows, reject out-of-row/bounds targets and keep every button tabbable. Switch focus restoration from completion descriptions to stable IDs.
- [ ] Rerun that subset; expect pass. Commit locally: `Show verified results and navigate cards by position`.

### Task 3: Shareable Pokédex details and project evidence

**Files:** Modify `src/pc/CareerPC.tsx`, `src/pc/PokedexEntry.tsx`, `src/data/portfolioData.ts`, `src/styles/global.css`, `src/pc/CareerPC.test.tsx`, `src/pc/PokedexEntry.test.tsx`, `src/app/App.test.tsx`. Add verified media only under `public/projects/`.

- [ ] Test opening, cycling and Back/Forward with MemoryRouter, launcher focus after cycling, fresh deep-link close, Escape/backdrop, tab wrapping, scroll reset, single title, repository destination and event counts. Retain invalid, legacy and hidden Interests checks.
- [ ] Run `npm test -- src/pc src/app src/navigation`; expect local-selection and absent navigation failures.
- [ ] Use existing pokemonPath and resolved route. Push detail state with the original launcher ID, replace on `onStep(delta: -1 | 1): void` retaining state, pop on internal close or replace with parent if fresh. Restore focus without page jumps and lock only the background while open.
- [ ] Keep Close above the scrolling content. Announce changed headings, retain skills/type, add problem, contribution and result with 17–19px prose. Inspect public project media for permissions and privacy; use only verified, attributed lazy images or demo links, otherwise just the repository. Track intentional opens and repository clicks via task 1.
- [ ] Rerun that subset; expect pass. Commit locally: `Make Pokédex entries shareable and show project evidence`.

### Task 4: Responsive controls and opt-in sound

**Files:** Modify `src/audio/BackgroundMusic.tsx`, `src/audio/MusicControl.tsx`, `src/preferences/usePreferences.ts`, `src/pc/CareerPC.tsx`, `src/styles/global.css` and tests `src/audio/BackgroundMusic.test.tsx`, `src/preferences/usePreferences.test.tsx`, `src/pc/CareerPC.test.tsx`, `src/styles/global.test.ts`.

- [ ] Test both off on first visit and storage failure, saved choices, no initial track request, visibility changes, current and stale play rejection, and one event on successful user play.
- [ ] Run `npm test -- src/audio src/preferences src/pc/CareerPC src/styles`; expect prior SFX/preload behavior.
- [ ] Use a single MusicControl beside SFX. Allow fixed positioning only outside transformed ancestors with enough desktop gutter. Keep source unset before first request, preserve playback position on pause and ignore stale promises after cleanup. Report current failure via `onPlaybackError(): void` to restore Play. Avoid unrelated gesture retries.
- [ ] Rerun that subset; expect pass. Commit locally: `Keep audio optional and controls clear of content`.

### Task 5: Stepped motion and pixel assets

**Files:** Modify `src/pc/PixelSprite.tsx`, `src/profile/TrainerWalkScene.tsx`, `src/styles/global.css`, `src/pc/PixelSprite.test.tsx`, `src/profile/TrainerWalkScene.test.tsx`, `src/styles/global.test.ts`. Optimize `public/pixel-landscape-bg.png` and `public/trainer-walk.png` losslessly. Adjust only published sprite frames under `src/assets/sprites/` if needed.

- [ ] Test distinct sprite hooks, stable reduced-motion frames, immediate text, trainer rests and fallback dimensions. Preserve palette and frame alignment checks.
- [ ] Run `npm test -- src/assets src/styles src/profile src/pc/PixelSprite`; expect absent idle treatments.
- [ ] Apply the spec's eight gestures using per-sprite data attributes and stepped CSS with 3–7s idle intervals. Trigger on focus, hover and opening. Pause the trainer between walks, add a stepped blink and disable all effects for reduced motion. Compare lossless output against 1,008,332 and 244,452 bytes respectively; keep only smaller equivalent images.
- [ ] Rerun that subset and inspect animation frames at normal and enlarged sizes; expect pass and crisp alignment. Commit locally: `Stagger pixel gestures and reduce image transfer`.

### Task 6: Social card and cross-device verification

**Files:** Update `public/portfolio-preview.png`, `index.html`, `src/app/favicon.test.ts` and `README.md`. Refine `src/styles/global.css` with corresponding `src/styles/global.test.ts` regressions as needed.

- [ ] Test matching absolute Open Graph and Twitter image URLs, descriptive alt text and 1200×630 dimensions. Run `npm test -- src/app/favicon`; expect missing alt coverage.
- [ ] Render the trainer card with the local font, identity, role and employers at the approved dimensions. Inspect at thumbnail scale. Update metadata and document the new controls, routes and analytics. Rerun the metadata test; expect pass.
- [ ] Run `npm test -- --maxWorkers=2` and `npm run build`; require zero failures. Start `npm run preview` locally. Keep production analytics blocked during browser checks.
- [ ] At all eight spec sizes check scroll width, corner and center hit targets before/after scroll, wrapping, sprite separation, reachable Close and no extra panel height. At 375×667 verify AWS is visible and Résumé unobstructed. Exercise all destinations, eight entries, deep links, keyboard, history, saved choices, reduced motion and network silence before Play.
- [ ] For any regression, reproduce, add a focused failing check, correct it and rerun affected checks plus the full suite and build. Run `git diff --check`; expect no errors. Commit locally: `Refresh share preview and verify responsive portfolio`. Report evidence and any media omissions; do not push.
