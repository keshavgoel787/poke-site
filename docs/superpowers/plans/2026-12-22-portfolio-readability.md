# Portfolio Readability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make results easier to scan and individual projects easier to share, keeping the handheld UI.

**Architecture:** Extend the current roster, native dialog and single music player. Use the published project data and existing sprites to produce static project pages and social cards at build time.

**Tech Stack:** React, TypeScript, CSS, Vite, Vitest, Vercel static rewrites.

**Spec:** [Approved changes](../specs/2026-12-22-portfolio-readability-design.md)

## Global Constraints

Keep the two published tabs, trainer, sprites, landscape, pixel font and palette. Preserve verified claims, existing URLs, analytics and audio preferences. No deployment.

## Review Focus

- Fit WPS at 1366×768; preserve natural scrolling at smaller sizes.
- Keep all popup actions reachable at 320px and on short landscape screens.
- Hide the scroll arrow at the bottom and recompute after Next and resize.
- Respect reduced motion and do not show a playing equalizer during blocked autoplay.
- Direct project links must return distinct metadata without JavaScript and still open the correct dialog.

---

### Task 1: Roster readability, impact, and tab controls

**Files:** Modify src/pc/CreatureGrid.tsx, src/pc/CareerPC.tsx, src/styles/global.css; test src/styles/global.test.ts and src/pc/CareerPC.test.tsx.

**Interfaces:** CardContents consumes CareerEntry.result; key the roster panel by box.id, not by entry.

- [ ] Test readable metadata, a dark blue result treatment and selected state; assert `expect(screen.getByRole('tabpanel')).not.toBe(oldPanel)` after switching tabs.
- [ ] Run `npm test -- src/styles src/pc/CareerPC`; confirm failure on new expectations.
- [ ] Increase type sizes, trim laptop spacing, deepen the selected tab inset and add a short stepped panel transition with reduced-motion opt-out. Keep keyboard focus and 44px targets.
- [ ] Rerun focused tests, check WPS bottom at 1366×768 and no sideways scrolling at 320px. Commit locally.

### Task 2: Detail views, badges and playback feedback

**Files:** Modify src/pc/PokedexEntry.tsx, src/pc/ProjectPreview.tsx, src/pc/CreatureGrid.tsx, src/data/portfolioData.ts, src/audio/MusicControl.tsx, src/audio/BackgroundMusic.tsx and src/styles/global.css. Test src/pc/PokedexEntry.test.tsx, src/pc/CareerPC.test.tsx and src/styles/global.test.ts.

**Interfaces:** Use publishedRosterTabs order for No. 001–008. Reuse the roster trophy drawing and entry.award. Drive equalizer visibility from actual playback.

- [ ] Replace the obsolete screenshot-action test with `expect(screen.queryByRole('link', {name:'Route screenshot'})).toBeNull()` and verify full-size and source links. Assert gold/silver awards, numbers, scroll cue before/after scrolling, resize and Next, and no active bars when playback is blocked or paused.
- [ ] Run `npm test -- src/pc src/styles src/audio`; confirm missing behavior fails.
- [ ] Add detail numbers, pixel medals, clearer dates, dark blue accomplishments and flat skill labels. Remove the redundant demo field/action, enlarge the map preview without losing the full view. Use scroll and ResizeObserver for the overflow cue; compact landscape header/footer. Show small stepped bars beside Music during playback; suppress motion when requested.
- [ ] Repeat tests, check keyboard, Next, overflow at 375×667 and 844×390 and music continuity. Commit locally.

### Task 3: Project-specific sharing and release checks

**Files:** Add scripts/projectSharing.ts, scripts/projectSharing.test.ts and public/projects/{remetra,forgetmenot,breathe-easy}-share.png. Modify vite.config.ts, vercel.json, src/pc/CareerPC.tsx and README.md.

**Interfaces:** Build project HTML from the bundled index using published entry IDs, titles, summaries and canonical URLs. Use the same titles on internal navigation.

- [ ] Assert each HTML response contains `og:url` for its own project, distinct title, description and absolute 1200×630 social image, matching Twitter fields, and the app script; verify no homepage metadata changes.
- [ ] Run `npm test -- scripts/projectSharing`; confirm missing output fails.
- [ ] Render three 1200×630 pixel cards using existing sprites, type and trainer-card colors. Generate static HTML per project and route the three public paths ahead of the Vercel fallback. Keep other routes working.
- [ ] Run `npm test`, `npm run build`, `git diff --check`; inspect all previews and direct routes with and without JavaScript and check desktop and phone layouts. Commit locally.
