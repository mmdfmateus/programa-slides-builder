## Destination

A build-ready product brief for a single-operator web app that assembles COMU JOVEM-style worship **programas** from a curated song library plus optional sections, exports a projection-ready PDF, and uses Canva research to prioritize how results land in Canva for edit/share/store — implementation is a later round.

## Notes

- Domain: Christian youth community worship service slideshow prep (COMU JOVEM); primary example: `Programa Comu - 210626.pdf`.
- Skills every session should consult: `/grilling`, `/domain-modeling`; `/research` for AFK research tickets; `/prototype` only if a ticket calls for it.
- Standing preferences locked in charting: PDF is a valid primary deliverable; Canva is a strong convenience preference (not rebuilding Canva); no co-edit; curated song library with ordered slide chunks; Música = title slide + chunks; section types Abertura / Música / Recados / Brincadeira / Momento; Recados & Brincadeira = title (+ optional label) + blank slides (no image upload); projection-first visuals; no auth; host on Vercel with a simple data store; save/reuse programas; Abertura = community name + optional subtitle; PT-BR UI.
- Language rule: English for code/data and `CONTEXT.md` canonical terms; PT-BR for all user-facing copy.
- UI: use **shadcn** for components and composition; treat `/Users/mateus/Documents/repos/competitors-radar` as the reference repo for patterns (setup, component usage, composition).
- Tracker: local-markdown under `.scratch/` — see `docs/agents/issue-tracker.md`.
- Plan, don't implement: this map produces the brief, not the app. **Destination reached:** [PRD.md](PRD.md).

## Decisions so far

- [Domain model for programa and library](issues/01-domain-model.md) — English glossary in `CONTEXT.md` (Program, Section, Song, Lyric chunk, Export, …) with PT-BR UI labels; Song vs Song section distinguished; announcements/game = title + blanks.
- [Vercel data store without auth](issues/03-vercel-data-store.md) — Default Neon Postgres via Vercel Marketplace; Upstash fallback; Blob for files only; Global Config out.
- [PDF export approach](issues/04-pdf-export-approach.md) — Default `@react-pdf/renderer` at 960×540 pt; Puppeteer/chromium-min only if CSS-parity needed later.
- [Canva interop options](issues/02-canva-interop-options.md) — PDF primary; v1 = manual Canva upload; later Connect Design Import; defer Autofill/Apps SDK.
- [Slide layout system](issues/05-slide-layout-system.md) — COMU style (orange/purple/white); layouts: simple opening, title-chip, lyric, empty-orange blank; not pixel-exact.
- [Library and programa flows](issues/06-library-and-programa-flows.md) — Biblioteca CRUD; Program editor = draggable blocks + pickers only; 1 fixed blank for Recados/Brincadeira; minimal autosave lifecycle; duplicate nice-to-have.
- [Prioritize Canva path](issues/07-prioritize-canva-path.md) — v1 = PDF Export + documented manual Canva upload; Connect Design Import later; no Autofill/Apps SDK/PPTX in v1.
- [Write product brief](issues/08-write-product-brief.md) — Build-ready PRD at [PRD.md](PRD.md).

## Not yet specified

- Whether/how to seed the song library from existing Canva decks or past PDFs.
- Backup / export / import of the library and programas as portable files.
- Prep surface: desktop-first vs needing to work well on phone/tablet.
- Momento variants beyond a single marker slide (e.g. multiple named moments in one section).

## Out of scope

- Implementing, deploying, or styling the production app (later round).
- Auth / login / multi-user roles.
- In-app co-editing of a programa.
- Image upload or in-app image management for Recados.
- Game logic, timers, or a games content library.
- Pixel-parity with every existing Canva deck.
- Multi-community / multi-tenant product.
