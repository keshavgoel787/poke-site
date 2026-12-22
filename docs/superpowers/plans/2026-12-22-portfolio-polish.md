# Portfolio Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Surface project evidence, simplify technology lists, and make audio and small interactions work consistently in the current pixel UI.

**Architecture:** Retain the native dialog and its keyed sprite. CareerPC owns one music controller; its page and dialog buttons share state. Use local static preview assets and a compact seamless music file.

**Tech Stack:** React, TypeScript, CSS, Vite, Vitest, Testing Library, FFmpeg.

**Spec:** [Portfolio polish](../specs/2026-12-22-portfolio-polish-design.md)

## Global Constraints

Keep the current palette, pixel fonts, public tabs, verified copy, analytics and URLs. No Interests, availability or bio additions. Do not deploy, change AWS or overwrite the source track.

## Review Focus

- On narrow screens the GitHub action and preview must precede long copy and technologies.
- A missing screenshot must leave a usable repository link.
- Switching entries must replay the opening gesture without overriding reduced motion.
- Clicking a dialog music button first must not double-play; paused music stays paused across entries.
- Rapid repeated copies must restart the timer; denied clipboard permission must leave the address visible.

---

### Task 1: Project evidence, badges and sprite reactions

**Files:** Modify `src/data/portfolioData.ts`, `src/pc/PokedexEntry.tsx`, `src/styles/global.css`, `README.md`. Add `public/projects/breathe-easy.png` from the verified route screenshot and `src/pc/ProjectPreview.tsx`. Test `src/pc/PokedexEntry.test.tsx`, `src/styles/global.test.ts`.

**Interfaces:** `ProjectPreview({entry}: {entry: CareerEntry})` consumes existing media and demo data plus an optional ordered walkthrough. Only projects receive previews.

- [ ] Test all three projects: `expect(source).toAppearBefore(preview)`, `expect(preview).toAppearBefore(moves)`; after image error assert `expect(source).toBeVisible()`. Verify a changed entry creates a fresh sprite and every skill remains readable.
- [ ] Run `npm test -- src/pc/PokedexEntry src/styles`; expect missing previews/order to fail.
- [ ] Put actions and a compact, uncropped preview directly below the intro. Retain the full-size screenshot links and use a labeled Remetra walkthrough. Wrap all technologies into outlined badges. Give the keyed detail sprite a single stepped reaction before its existing idle cycle; keep reduced motion static.
- [ ] Repeat focused tests; expect pass. Check all dialogs at 320, 375, 768 and 1440px, including reduced motion, failed images, focus, direct links and Next.
- [ ] Commit only the listed changes locally.

### Task 2: Shared player and lightweight loop

**Files:** Modify `src/audio/MusicControl.tsx`, `src/audio/BackgroundMusic.tsx`, `src/pc/CareerPC.tsx`, `src/pc/PokedexEntry.tsx`, `src/styles/global.css`, `README.md`. Add `public/audio/littleroot-loop.mp3`. Test `src/audio/BackgroundMusic.test.tsx` and `src/pc/CareerPC.test.tsx`.

**Interfaces:** Extract `useMusicControl(enabled: boolean, setEnabled: (value: boolean) => void)` for one mounted audio element and shared play/pause button props. Pass the compact button into the dialog footer alongside Previous and Next.

- [ ] Test `expect(screen.getAllByTestId('background-music')).toHaveLength(1)`, one play call after a blocked first gesture retries, no new plays across Next/Close while paused, and a single source fallback on media failure only.
- [ ] Run `npm test -- src/audio src/pc/CareerPC`; expect the missing dialog control and local loop to fail.
- [ ] Identify repeated musical phrases in the credited CloudFront audio. Align matching samples, blend the boundary and encode one cycle targeting under 2 MB. Verify the decoded join and listen to two passes. Preserve attribution, volume, visibility handling and the distinction between media and autoplay failures.
- [ ] Connect both controls to the shared player. Repeat focused tests; expect pass. Check the compact footer at 320px and keyboard order in an overflowing dialog.
- [ ] Commit the player, tests, credited loop and documentation locally.

### Task 3: Copy feedback and final verification

**Files:** Modify `src/profile/TrainerProfile.tsx` and `src/profile/TrainerProfile.test.tsx`.

**Interfaces:** Keep `ProfessionalLinks` and the existing accessible status message.

- [ ] With fake timers assert `expect(screen.getByRole('status')).toHaveTextContent(/copied/i)` at 1,999ms, absence at 2,000ms, a fresh window on a second copy, and a persistent address on denial.
- [ ] Run `npm test -- src/profile/TrainerProfile`; expect the old success message to remain.
- [ ] Clear and restart a success-only timer on copy; cancel it on denial and unmount.
- [ ] Run `npm test`, `npm run build`, and `git diff --check`; expect no failures. Check both tabs, keyboard navigation, audio continuity and mobile preview positions in the built site.
- [ ] Commit the feedback change locally and report checks and remaining limitations.
