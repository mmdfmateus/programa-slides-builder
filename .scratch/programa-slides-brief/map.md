## Destination

A build-ready product brief for a single-operator web app that assembles COMU JOVEM-style worship **programas** from a curated song library plus optional sections, exports a projection-ready PDF, and uses Canva research to prioritize how results land in Canva for edit/share/store — implementation is a later round.

## Notes

- Domain: Christian youth community worship service slideshow prep (COMU JOVEM); primary example: `Programa Comu - 210626.pdf`.
- Skills every session should consult: `/grilling`, `/domain-modeling`; `/research` for AFK research tickets; `/prototype` only if a ticket calls for it.
- Standing preferences locked in charting: PDF is a valid primary deliverable; Canva is a strong convenience preference (not rebuilding Canva); no co-edit; curated song library with ordered slide chunks; Música = title slide + chunks; section types Abertura / Música / Recados / Brincadeira / Momento; Recados & Brincadeira = title (+ optional label) + blank slides (no image upload); projection-first visuals; no auth; host on Vercel with a simple data store; save/reuse programas; Abertura = community name + optional subtitle; PT-BR UI.
- Tracker: local-markdown under `.scratch/` — see `docs/agents/issue-tracker.md`.
- Plan, don't implement: this map produces the brief, not the app.

## Decisions so far

<!-- empty at charting -->

## Not yet specified

- Default blank-slide counts and how the operator adjusts them for Recados / Brincadeira.
- Whether/how to seed the song library from existing Canva decks or past PDFs.
- Backup / export / import of the library and programas as portable files.
- Prep surface: desktop-first vs needing to work well on phone/tablet.
- Concrete app stack beyond “web app on Vercel” (framework, PDF library, etc.) — may graduate after store + PDF research.
- Momento variants beyond a single marker slide (e.g. multiple named moments in one section).

## Out of scope

- Implementing, deploying, or styling the production app (later round).
- Auth / login / multi-user roles.
- In-app co-editing of a programa.
- Image upload or in-app image management for Recados.
- Game logic, timers, or a games content library.
- Pixel-parity with every existing Canva deck.
- Multi-community / multi-tenant product.
