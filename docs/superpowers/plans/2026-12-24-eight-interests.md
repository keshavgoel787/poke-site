# Eight Trainer Card interests implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Implement the eight approved interest views inside the flipped Trainer Card.

**Architecture:** Reuse the existing native dialog, photo fallback, keyboard controls and roster. Separate album data, pixel scenes and interest-specific panels. Keep existing career and project navigation.

**Tech Stack:** React, TypeScript, CSS, SVG, Vitest.

**Spec:** Approved Memories/Fitness mockup in this conversation, local reference .superpowers/brainstorm/22555-1798134038/content/memories-fitness.html.

## Global Constraints

Keep the portfolio's existing pixel style. No real photos, external links, music playback changes, API integrations or deployment. Clearly distinguish illustrative sample favorites and stats from real personal information. No dead buttons or nested dialogs.

## Review Focus

- Front of Trainer Card remains compact when back needs extra height.
- All eight interests remain reachable at 320px width.
- Switching interest clears previous tab, slide and enlargement.
- Photo fallback and keyboard navigation work with no photos.
- Music is a visual preview and never reports live activity.

---

### Task 1: Eight launchers and sprites

Files: src/data/portfolioData.ts, src/data/portfolioData.test.ts, src/data/interestAlbums.ts, src/pc/PixelSprite.tsx, src/assets/sprites/{reading,memories,gym}-a.svg, src/profile/TrainerProfile.test.tsx, src/styles/global.css.

- [ ] Update roster and flip tests: expect(interests.getAllByRole('button')).toHaveLength(8); assert Bhangra, Sigma Beta Rho, Games & Collecting, Reading, Music, Food, Memories, Fitness in order and eight still sprites with reduced motion.
- [ ] Run npm test -- TrainerProfile portfolioData; expect six vs eight failure.
- [ ] Use the approved book, camera and dumbbell artwork. Keep hiking art for Fitness. Render four columns on desktop and two on narrow screens without enlarging the front unnecessarily.
- [ ] Run the targeted tests again, verify both faces in Chrome at 320px and desktop, then commit only these files locally.

### Task 2: Themed galleries and panels

Files: src/profile/InterestDialog.tsx, src/profile/InterestPreview.tsx, src/profile/InterestDetails.tsx, src/data/interestAlbums.ts, src/profile/TrainerProfile.test.tsx, src/styles/global.css, README.md.

- [ ] Test all eight views: assert BU Bhangra captain and sets, chapter photos, four game selectors, reading shelf, visual listening panel, restaurants, Memories thumbnails and Gym/Hiking panels. Assert switching Hiking to Gym resets the slide; next from Fitness opens Bhangra. Verify no unconfigured links, sample labels and existing Escape/focus behavior.
- [ ] Run npm test -- TrainerProfile; expect missing controls.
- [ ] Add per-interest preview scenes from the approved mockup and typed album content, preserving optional photos with alt text and captions. Render selectors for Pokémon, Destiny 2, Elden Ring, League and for Gym/Hiking. Keep the music display silent, use the existing dialog footer and document content replacement.
- [ ] Run npm test -- --maxWorkers=1 and npm run build; expect pass. Check keyboard, thumbnails, enlargement and all eight views on mobile and desktop in Chrome. Commit locally.
