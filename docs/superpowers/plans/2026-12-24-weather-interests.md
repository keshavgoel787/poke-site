# Weather and interest albums implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add the approved seasonal scenery and single-popup interest galleries to the Trainer Card.

**Architecture:** Keep weather separate from the sky clock. Open one native dialog from the flipped card with a data-driven album per interest.

**Tech Stack:** React, TypeScript, CSS, Vitest, Vite.

**Spec:** Approved seasonal-skies-and-interests preview and inline carousel sketch in this conversation.

## Global Constraints

Keep the existing sprites, fonts, palette and two roster tabs. No location request, new audio, fake photos, invented personal details, production preview toolbar or deployment.

## Review Focus

- Season boundaries follow the visitor's calendar.
- Reduced motion disables weather.
- No photos yet: clearly marked pixel placeholders.
- Escape collapses before closing and focus returns to the trigger.
- Changing interest resets the slide and expanded state.

### Task 1: Seasonal scenery

Files: src/profile/SeasonalWeather.tsx, src/profile/SeasonalWeather.test.tsx, src/profile/TrainerProfile.tsx, src/styles/global.css.

- [ ] Test spring petals, summer clouds, occasional warm-season rain, autumn leaves, winter snow, clear intervals and reduced motion. Run npm test -- SeasonalWeather; expect failure.
- [ ] Implement weatherAt(date: Date) and SeasonalWeather with a behind-card, click-through pixel layer. Recheck on tab return and clear timers on unmount.
- [ ] Run npm test -- SeasonalWeather; expect pass. Check all four sky phases. Keep the changes local.

### Task 2: Interest albums

Files: src/profile/TrainerProfile.tsx, src/profile/TrainerProfile.test.tsx, src/profile/InterestDialog.tsx, src/data/interestAlbums.ts, src/styles/global.css, README.md.

- [ ] Test six launchers, one dialog, wrapping slide controls, expansion, Escape, focus restoration, switching interests and missing photos. Run npm test -- TrainerProfile; expect failure.
- [ ] Implement InterestDialog with previous/next interests, separate photo arrows and dots, inline enlargement, and short factual descriptions. Accept future photo sources, alt text and captions. Document how to replace the sample art.
- [ ] Run npm test -- --maxWorkers=1 and npm run build; expect no failures. Review narrow layouts and keyboard controls. Keep both tasks local pending a push request.
