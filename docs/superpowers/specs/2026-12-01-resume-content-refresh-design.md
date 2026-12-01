# Résumé Content Refresh Design

## Intent

Update the published portfolio so its professional facts match the November 2026 résumé while preserving the existing Pokémon-inspired presentation. The website should remain concise and visual; the résumé and existing Pokédex detail dialogs carry the denser professional information.

## Goals

- Replace the downloadable résumé with `KeshavGoelResume_Updated.pdf`.
- Refresh dates, highlights, and technology lists that changed in the new résumé.
- Keep roster-card copy concise and keep detail-dialog claims directly supported by the résumé.
- Keep automated content expectations and README provenance accurate.

## Non-goals

- Do not redesign the trainer card, roster cards, sprites, animation, audio, navigation, or responsive layout.
- Do not add GPA, phone number, coursework, citizenship, or a standalone skills section to the visible website.
- Do not publish the unfinished Interests tab.
- Do not add new experience or project entries.

## Constraints

- The new résumé is the source of truth for professional facts.
- Preserve the existing `CareerEntry`, `Roster`, and `TrainerProfile` interfaces.
- Preserve the trainer-card fields and professional links already displayed.
- Keep all copy readable at the existing card and dialog sizes.

## Approaches

1. **Focused factual refresh (selected):** update the centralized data, its tests, the downloadable PDF, and README provenance. This keeps the portfolio coherent without making the visual interface résumé-dense.
2. **Expanded résumé-style website:** add skills, coursework, GPA, and more bullets to the interface. Rejected because it would make the site busier and duplicate the downloadable résumé.

## Content Decisions

- AWS ends in October 2026 and emphasizes the shipped Python, Lambda, MCP, AgentCore Gateway, CDK, IAM, and observability work.
- WPS Data Lab ends in October 2026 and emphasizes the 539-observation panel, hierarchical REML analysis, 77% explained variation, and forthcoming paper.
- Remetra uses the current React Native, FastAPI, PostgreSQL, pgvector, Gemini, and Docker stack.
- DraftKings and ForgetMeNot receive more precise résumé-backed technology names where useful; existing concise card labels remain within the current layout.
- ProcureMate AI, Johnson & Johnson, and BreatheEasy retain accurate concise summaries, with terminology normalized to the new résumé where needed.

## Acceptance Criteria

- Published website content contains no stale `Present` dates for AWS or WPS Data Lab.
- Remetra no longer advertises Supabase, Ollama, or Neo4j.
- Every professional highlight and move remains traceable to the new résumé.
- `public/resume.pdf` matches the supplied updated résumé byte-for-byte.
- The complete test suite and production build pass.

