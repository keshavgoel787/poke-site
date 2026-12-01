# Résumé Content Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the published portfolio’s professional content and downloadable résumé match the supplied November 2026 résumé without changing the visual design.

**Architecture:** Keep `src/data/portfolioData.ts` as the single source of website content and update its contract tests before implementation. Replace the static résumé asset byte-for-byte and update README provenance, then verify the full React/Vite application.

**Tech Stack:** React, TypeScript, Vite, Vitest, static PDF asset

**Spec:** `docs/superpowers/specs/2026-12-01-resume-content-refresh-design.md`

## Global Constraints

- Preserve the existing `CareerEntry`, `Roster`, and `TrainerProfile` interfaces.
- Do not change visual layout, sprites, animations, audio, navigation, or responsive behavior.
- Do not add GPA, phone number, coursework, citizenship, or a visible skills section.
- Keep the Interests tab unpublished.
- Use `/Users/keshavgoel/Downloads/Keshav Goel Resumes/KeshavGoelResume_Updated.pdf` as the professional-content source of truth.

## Review Focus

- Stale open-ended dates: data tests must assert AWS and WPS both end in October 2026.
- Stale project technology: data and component tests must reject the old Remetra stack and display the new concise stack.
- Unsupported detail claims: exact data tests must pin each changed highlight and move list to résumé-backed wording.
- Accidental profile expansion: trainer-profile tests must continue asserting the existing five displayed fields and links only.
- Wrong downloadable asset: a byte comparison must prove `public/resume.pdf` exactly matches the supplied PDF.

---

### Task 1: Refresh résumé-backed portfolio content

**Files:**
- Modify: `src/data/portfolioData.test.ts`
- Modify: `src/pc/CareerPC.test.tsx`
- Modify: `src/pc/PokedexEntry.test.tsx`
- Modify: `src/data/portfolioData.ts`

**Interfaces:**
- Consumes: existing `rosterTabs`, `publishedRosterTabs`, `trainerProfile`, `getRoster`, and `getRosterEntry` exports.
- Produces: the same exports with updated résumé-backed values; no type or signature changes.

- [ ] **Step 1: Update the exact-content tests to the new résumé facts**

Assert AWS dates are `Aug 2026 - Oct 2026`, WPS dates are `Oct 2024 - Oct 2026`, and Remetra card metadata is `React Native · FastAPI · PostgreSQL`. Pin the changed highlights and move lists for AWS, WPS, Remetra, DraftKings, and ForgetMeNot. Preserve assertions that Interests stays unpublished and the trainer profile is unchanged.

- [ ] **Step 2: Update component expectations for changed visible content**

Change roster and dialog assertions that reference AWS/WPS dates or the old Remetra card stack. Keep interaction and accessibility expectations unchanged.

- [ ] **Step 3: Run the focused tests and verify they fail for stale content**

Run: `npm test -- src/data/portfolioData.test.ts src/pc/CareerPC.test.tsx src/pc/PokedexEntry.test.tsx`

Expected: FAIL on the new dates, Remetra metadata, and updated detail content.

- [ ] **Step 4: Update `rosterTabs` values without changing its structure**

Edit only résumé-backed fields in `src/data/portfolioData.ts`: `dates`, `cardMetadata`, `highlight`, and `moves`. Keep IDs, categories, sprite IDs, entry ordering, profile data, and publication filtering unchanged.

- [ ] **Step 5: Run the focused tests**

Run: `npm test -- src/data/portfolioData.test.ts src/pc/CareerPC.test.tsx src/pc/PokedexEntry.test.tsx`

Expected: all focused tests PASS.

- [ ] **Step 6: Commit the content refresh**

```bash
git add src/data/portfolioData.ts src/data/portfolioData.test.ts src/pc/CareerPC.test.tsx src/pc/PokedexEntry.test.tsx
git commit -m "feat: refresh portfolio from updated resume"
```

### Task 2: Publish the updated résumé and verify the release

**Files:**
- Replace: `public/resume.pdf`
- Modify: `README.md`

**Interfaces:**
- Consumes: the trainer profile’s existing `/resume.pdf` link.
- Produces: a byte-identical published copy of the supplied résumé at that URL.

- [ ] **Step 1: Compare the current and supplied résumé assets**

Run: `cmp -s public/resume.pdf '/Users/keshavgoel/Downloads/Keshav Goel Resumes/KeshavGoelResume_Updated.pdf'`

Expected: non-zero exit status before replacement.

- [ ] **Step 2: Replace the published résumé asset**

Copy `/Users/keshavgoel/Downloads/Keshav Goel Resumes/KeshavGoelResume_Updated.pdf` to `public/resume.pdf` without modifying PDF bytes.

- [ ] **Step 3: Update README provenance**

Change the documented source path to `/Users/keshavgoel/Downloads/Keshav Goel Resumes/KeshavGoelResume_Updated.pdf`; leave all deployment and music-credit content unchanged.

- [ ] **Step 4: Verify the PDF copy**

Run: `cmp -s public/resume.pdf '/Users/keshavgoel/Downloads/Keshav Goel Resumes/KeshavGoelResume_Updated.pdf'`

Expected: exit status 0.

- [ ] **Step 5: Run full verification**

Run: `npm test`

Expected: all tests PASS.

Run: `npm run build`

Expected: TypeScript and Vite production build complete successfully.

- [ ] **Step 6: Inspect repository scope**

Run: `git diff --check` and `git status --short`

Expected: no whitespace errors; only planned files, the design document, and this plan are changed, plus the pre-existing untracked `.DS_Store`.

- [ ] **Step 7: Commit the published asset and documentation**

```bash
git add public/resume.pdf README.md docs/superpowers/specs/2026-12-01-resume-content-refresh-design.md docs/superpowers/plans/2026-12-01-resume-content-refresh.md
git commit -m "docs: publish updated resume"
```
