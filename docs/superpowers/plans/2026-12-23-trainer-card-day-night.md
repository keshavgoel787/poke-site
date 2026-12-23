# Trainer Card and local sky implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Flip the Trainer Card to six illustrated interests and adapt the landscape to the visitor's local time.

**Architecture:** TrainerProfile owns the visible side, reusing the interest data and PixelSprite. A local clock hook drives fixed scenery behind both panels independently of the card.

**Tech Stack:** React, TypeScript, CSS, Vitest, Testing Library, Vite.

**Spec:** docs/superpowers/specs/2026-12-23-trainer-card-day-night-design.md

## Global Constraints

Preserve the yellow panels, pixel styling, professional links, music and the two published tabs. No interest pages or location requests.

## Review Focus

- The long games caption wraps on phones without clipping.
- Keyboard flips keep focus and hide inactive content from assistive technology.
- Reduced motion avoids the flip animation.
- An open overnight tab wakes up to the right local scene.
- Night decorations stay behind the cards and never intercept clicks.

---

### Task 1: Simple Trainer Card back

**Files:** Modify `src/profile/TrainerProfile.tsx`, `src/data/portfolioData.ts`, `src/styles/global.css`. Test in `src/profile/TrainerProfile.test.tsx` and `src/data/portfolioData.test.ts`.

**Interfaces:** Consume getRoster('interests'), PixelSprite and usePreferences().reducedMotion. Preserve TrainerProfile() and publishedRosterTabs.

- [ ] Add tests for FLIP → BACK → FLIP using keyboard and click. Assert `expect(toggle).toHaveFocus()`, `expect(screen.getByText('Pokémon · Destiny 2 · League · Elden Ring')).toBeVisible()`, six noninteractive items, inactive face hidden, links and tabs unchanged, reduced motion honored.
- [ ] Run `npm test -- TrainerProfile portfolioData`; expect missing flip and new captions.
- [ ] Update interest titles and roles per spec. Use one persistent toggle, central stepped flip and shared links. Align both faces in one desktop footprint, with three columns switching to two on phones and no animation for reduced motion.
- [ ] Rerun focused tests; expect all passing. Check both faces at 320px and 1366×768 for readable caption wrapping, stable desktop roster and working touch controls.
- [ ] Commit these paths: `git commit -m "Flip the Trainer Card to six illustrated interests" -- src/profile/TrainerProfile.tsx src/profile/TrainerProfile.test.tsx src/data/portfolioData.ts src/data/portfolioData.test.ts src/styles/global.css`.

### Task 2: Local landscape

**Files:** Create `src/profile/useLocalSky.ts` and `src/profile/useLocalSky.test.ts`. Modify `src/profile/TrainerProfile.tsx`, `src/styles/global.css`, `src/styles/global.test.ts` and `README.md`.

**Interfaces:** useLocalSky(): 'sunrise' | 'day' | 'sunset' | 'night' feeds the screen's data-sky attribute.

- [ ] With a fake local clock, check midnight and both sides of 05:00, 08:00, 17:00, 20:00. After jumping from night to 09:00 and dispatching visibilitychange assert `expect(result.current).toBe('day')`. Check cleanup and that decorative CSS has `pointer-events: none`.
- [ ] Run `npm test -- useLocalSky global`; expect missing hook and styles.
- [ ] Schedule the next local transition, resync on visibility and clean up. Preserve daytime exactly. Layer peach, orange/purple and midnight colors over the fixed landscape, with stepped pixel stars and moon at night. Document both features.
- [ ] Inspect all four phases on laptop and phone. Run `npm test` and `npm run build`; expect no failures or build errors.
- [ ] Stage only the listed paths and commit with `git commit -m "Follow local time with four pixel landscape palettes"`.
