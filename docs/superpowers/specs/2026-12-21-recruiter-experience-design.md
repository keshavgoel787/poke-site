# Recruiter experience in the existing trainer card

## Intent and scope

A visitor should recognize Keshav, understand his work, and open a résumé or a specific project without learning game controls. Keep the original pixel trainer, bright yellow and blue menus, landscape, DS lettering, stepped sprites and two stacked panels. Experience and Projects are the only published tabs. Leave the existing Interests data, sprites and exclusion intact, including for direct URLs. No separate landing page, new credentials, invented metrics, new personal details, or changes to the résumé itself.

## Approaches

The requested approach is to apply the audit throughout the existing interface. Make the Trainer Card the introduction, the party the index of results, and the Pokédex the evidence. A separate conventional recruiter view would duplicate navigation and hide the character of the site. Fixing only spacing would leave results behind eight clicks. Retain React, Vite, React Router, the data module, and the native dialog. The builder chooses component boundaries, breakpoints, asset formats and exact copy within these constraints.

## First screen

Keep Trainer Card as a game label; make **Keshav Goel** the sole h1, followed by **Software Engineering & Data Science** and one concise line about previous work at AWS, DraftKings and Johnson & Johnson. Keep Northeastern University, major, May 2028, Boston and trainer ID secondary. No GPA. Preserve the trainer disc on the right; on phones aim for 120–150 px, smaller if needed. Bring the first job into view at 375×667 instead of making visitors scroll past a large portrait.

Make Résumé the primary action. Preserve new tabs for the PDF, GitHub and LinkedIn and mailto for Email. Add separate download and copy-email actions with clear accessible names, visible copy confirmation and a selectable fallback address if clipboard access fails. Do not hide actions behind hover. Simplify icons, nested borders and stripe contrast; keep crisp outlines, blue selection, visible focus, and ink text with at least 4.5:1 normal-text contrast. Aim for 28–36 px name, 14–16 px mobile actions, 15–17 px roles and desktop actions, 14–15 px dates and 17–19 px detail prose. Allow wrapping and vertical scrolling; keep touch targets at least 44 px.

## Roster and evidence

Use one or two columns as space permits, reserving distinct space for each sprite, title, role, metadata, one result and a pixel chevron. Remove fake completion bars, blue corner boxes, toggle semantics and “Entry complete” announcements. Use ordinary named buttons that open a dialog. Keep dates for experience and concise tech summaries for projects. Use the bundled résumé as the source of truth:

- AWS: security review from four weeks to two hours per ticket.
- DraftKings: 20 hours saved weekly on cloud cost analysis.
- ProcureMate AI: inventory automation in 20+ dental offices.
- Johnson & Johnson: on-demand clinical trial data for researchers; use the documented time saved or researcher count.
- WPS Data Lab: models explaining 77% of enforcement variation.
- Remetra: relating meals to autoimmune symptoms; 250 users and 10K+ entries.
- ForgetMeNot: narrated memories from personal photos and voice; second at HackRU among 300 teams.
- BreatheEasy: walking routes based on air quality; first at CSBase Hacks among 250 teams.

Use original pixel trophies for awards. In details, distinguish the problem, Keshav’s contribution and the result, retain type and skills, and avoid repeating the title. Link projects to GenerateNU/remetra, keshavgoel787/ForgetMeNot and Joeweh/BreatheEasy on GitHub in new tabs. Include real, publicly shareable screenshots or demo links where verified; inspect for private data, usage rights and broken links. Prefer local optimized, lazy-loaded assets with descriptive alt text. If no safe media is available, use the verified repository and result without placeholders or fabricated screenshots.

## Navigation

Make the existing /pokemon/:tab/:entryId route the only open-entry state. Opening pushes history; Previous and Next cycle inside that tab, replacing the detail URL and resetting detail scroll. Back returns to the roster in one step, Forward reopens. Close, Escape and backdrop restore the launching card and page scroll. Closing a fresh deep link replaces it with its parent roster and focuses the matching card. Keep legacy route redirects and invalid-route recovery. Keep the dialog close control reachable at the top while its body scrolls; trap focus, announce entry changes and prevent background interaction. Use ordinary Tab access and spatial arrows that follow the visible columns (Down from AWS goes to ProcureMate in two columns and DraftKings in one); do not jump across missing cells. Preserve tab keyboard support.

## Motion, sound and performance

Stagger short, stepped sprite gestures with 3–7 second idle intervals: Peccy arms, crown glint, pupil glance, double heartbeat, moving leaves, apple blink, flower smile, floating cloud. Respond to hover, keyboard focus and opening without moving surrounding text. Give the trainer rests between short walks and a blink. Remove delayed text reveals. Reduced motion shows stable poses and instant text.

Keep independent Music and SFX controls. New visitors start with both off; respect saved choices. Never fetch the track before playback is requested. Keep Music bottom-left only where there is a safe gutter, otherwise group it with SFX in the roster header. Avoid overlap at every scroll position. Preserve pause when hidden; a blocked play must not leave a false playing state. Optimize the landscape and trainer without blurring pixel edges; compare transferred sizes and check sprite frames.

## Sharing and measurement

Keep the 1200×630 trainer preview and fill the empty space with the name, role and previous employers. Update Open Graph and Twitter references and alt text. Keep Vercel Analytics and Umami. Send one optional Umami event per intentional action: resume-open, resume-download, github-click, linkedin-click, email-click, email-copy, experience-open, project-open, project-repository-click, music-play. Only use public entry IDs for context. No names, clipboard text, emails or other visitor identifiers. Blocking analytics must not affect the interface.

## Acceptance

Run the full test suite and production build. Verify all eight cards, professional links, copy/download, keyboard, history, direct and invalid URLs, silent defaults, saved choices, blocked analytics and reduced motion. Check 320×568, 375×667, 390×844, 768×1024, 1024×768, 1280×720, 1440×900 and 1920×1080 including short dialogs. No clipped text, page-width overflow, controls covering content, excessive empty panel height or forced fit that prevents scrolling. Inspect the generated share image at thumbnail size. Keep changes local for review; no deployment in this request.
