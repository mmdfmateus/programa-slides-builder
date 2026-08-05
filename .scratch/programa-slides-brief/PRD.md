# PRD: programa-slides-builder (v1)

Build-ready product brief for a single-operator web app that assembles COMU JOVEM-style worship **Programs** and exports a projection-ready PDF. Implementation is a separate round.

**Source map:** [map.md](./map.md)  
**Domain language:** [`CONTEXT.md`](../../CONTEXT.md)  
**Reference UI repo:** `/Users/mateus/Documents/repos/competitors-radar` (shadcn patterns)

---

## 1. Problem

Preparing the weekly worship slideshow today means hand-building a long Canva/PDF deck (lyrics, recados blanks, games, moments). Re-entering lyrics and restyling every week is slow. The operator needs a small prep tool: curate songs once, assemble a Program from blocks, export a PDF that can be projected and optionally uploaded to Canva for image fill-in / share / store.

## 2. Goals (v1)

- Curate a **Song library** (title + ordered lyric chunks).
- Assemble a **Program** from typed **Sections** via a simple block editor.
- **Export** a 16:9 PDF in COMU visual style.
- Document a **manual Canva upload** path for post-export edits (especially blank Recados slides).
- Host on **Vercel** with **Neon Postgres**; **no auth**.

## 3. Non-goals (v1)

- Implementing beyond this brief is out of *this* wayfinder effort; the *implementation round* still must not include:
  - Auth / login / roles / co-editing
  - Image upload or in-app Recados image management
  - Game logic, timers, games content library
  - Pixel-parity with every past Canva deck
  - Multi-community / multi-tenant product
  - “Open in Canva” / Connect OAuth / Design Import API
  - PPTX export, Autofill, Apps SDK
  - Version history; Program duplicate is nice-to-have only

## 4. Users

| Role | Notes |
| --- | --- |
| Operator | Single person who prepares the service Program. No co-editors. Anyone with the deploy URL can use the app (obscure URL is enough “privacy” for v1). |

## 5. Domain model (summary)

Canonical terms are **English** (code/data). User-facing copy is **PT-BR**. Full glossary: `CONTEXT.md`.

| Concept | Meaning |
| --- | --- |
| Program | Named ordered list of Sections; saved and Exported |
| Section | Typed unit that expands to one or more Slides |
| Section types | `opening`, `song`, `announcements`, `game`, `moment` (UI: Abertura, Música, Recados, Brincadeira, Momento — labels not frozen) |
| Song | Library entry: title + ordered Lyric chunks |
| Song section | References a Song → title Slide + one Slide per chunk |
| Lyric chunk | One slide-sized lyric text unit |
| Song library | Curated collection of Songs |
| Slide / Blank slide | Exported page; blank = empty orange for later fill-in |
| Export | Expand Program → PDF download |

**Expansion rules**

| Section type | Slides produced |
| --- | --- |
| Opening | Simple brand opening (community name + optional subtitle) |
| Song | Title-chip (song title) + one lyric Slide per Lyric chunk |
| Announcements | Title-chip (“Recados” or configured title) + **exactly 1** blank Slide |
| Game | Title-chip + optional label title-chip + **exactly 1** blank Slide |
| Moment | Title-chip with moment label (e.g. TEMPO DE ORAÇÃO) |

## 6. Product surfaces & flows

### 6.1 App areas

1. **Biblioteca** — manage Songs  
2. **Programas** — list Programs; open one = editor  

### 6.2 Biblioteca

- Create / edit / delete Songs  
- Edit chunks as an **ordered list of text boxes** (add / remove / reorder / edit text)  
- No audio, key, or artist fields  

### 6.3 Programas list

- Create / open / delete / rename  
- Autosave when editing  
- **Duplicate** = nice-to-have, not required  
- No version history  

### 6.4 Program editor

- **Assemble only:** add / drag-reorder / remove section blocks  
- **Pickers / short fields only** — no lyric editing, rich text, or slide WYSIWYG  
- Song block → pick Song from library  
- Opening → community name + optional subtitle  
- Moment → label text  
- Announcements / Game → title (and Game optional label); blanks fixed at 1 (no counter)  
- **Exportar PDF** button on the open Program  
- Short hint near Export: after download, upload the PDF in Canva (desktop) to edit/share/store / drop images on blanks  

## 7. Visual system (Export)

Inspired by `Programa Comu - 210626.pdf` — **style, not pixel-exact**.

- **Canvas:** 16:9 (`960×540` pt in `@react-pdf/renderer`)  
- **Palette:** orange field, deep-purple title chips, white type, COMU JOVEM mark  
- **Drop for v1:** music-player chrome, Alvo watermarks, required hero photo  

**Layouts**

1. **Opening** — simple brand + optional subtitle (no required photo)  
2. **Title chip** — orange + centered purple rounded bar, white title (song titles, Recados/Brincadeira, game labels, Moments)  
3. **Lyric** — centered white sans, ~4–6 lines/chunk, COMU mark bottom-right; no repeated song title on lyric slides  
4. **Blank** — empty orange only (no mark/text)  

Exact hex/fonts can be taken from the example PDF at implementation time.

## 8. Export & Canva

| Concern | v1 decision |
| --- | --- |
| Primary deliverable | PDF download |
| Generator | `@react-pdf/renderer` (no Chromium); server or client render OK; watch ~4.5 MB function body (stream/Blob if needed) |
| Canva | Documented **manual desktop upload** of the PDF |
| Later | Optional Connect Design Import (“Open in Canva”) |
| Out | Autofill, Apps SDK, PPTX unless editable lyrics in Canva become a real need |

Research: [02-canva-interop](./research/02-canva-interop-options.md), [04-pdf-export](./research/04-pdf-export-approach.md)

## 9. Technical recommendations

| Layer | Choice |
| --- | --- |
| Hosting | Vercel |
| Framework | **Next.js** (App Router) — aligns with Vercel + shadcn + competitors-radar reference |
| UI | **shadcn** components/composition; follow competitors-radar patterns |
| Data | **Neon Postgres** via Vercel Marketplace (default). Upstash = fallback; Blob = file artifacts only; not Global/Edge Config for library state |
| Auth | None — server-only DB credentials; obscure URL |
| i18n | PT-BR UI strings; English identifiers in code/schema |
| Backups | Plan portable dump/export later (fog); at least Neon restore + awareness that URL is shared |

Research: [03-vercel-data-store](./research/03-vercel-data-store.md)

**Suggested schema shape (illustrative, not final migrations)**

- `songs` (id, title, timestamps)  
- `lyric_chunks` (id, song_id, position, text)  
- `programs` (id, name, timestamps)  
- `sections` (id, program_id, position, type, payload JSON for type-specific fields / song_id FK)

## 10. Acceptance criteria (implementation round)

- [ ] Operator can CRUD Songs with ordered lyric chunks in Biblioteca  
- [ ] Operator can create/open/rename/delete a Program and autosave section order  
- [ ] Operator can add/reorder/remove section blocks with type pickers only  
- [ ] Song section Export = title chip + one lyric slide per chunk  
- [ ] Announcements/Game Export = title chip(s) + exactly one blank orange slide  
- [ ] Opening and Moment use the agreed layouts  
- [ ] Export downloads a 16:9 COMU-style PDF  
- [ ] UI is PT-BR; UI built with shadcn  
- [ ] Data persists in Neon on Vercel with no login  
- [ ] Export area includes a short Canva upload hint  

## 11. Open items (not blocking v1 build)

Still fog — decide during implementation only if they come up:

- Portable backup/export/import of library + Programs  
- Prep surface: desktop-first vs strong mobile prep UX  
- Moment variants beyond a single marker slide  
- Program **duplicate** (nice-to-have)

### Song library seed (ready for implementation)

- **Source:** COMU *Livrinho de cifras* (guitar chords booklet), copied to `data/sources/livrinho-de-cifras.md`  
- **Seed file:** `data/song-library-seed.json` — ~110 songs with chords stripped; heuristic `lyricChunks`  
- **Regenerate:** `python3 scripts/seed-from-cifras.py`  
- **Import:** on first deploy / migration, load seed into Neon `songs` + `lyric_chunks` (idempotent upsert by title or sourceNumber). Operator can fix chunks in Biblioteca afterward — auto-chunking is not perfect.

## 12. Out of scope (reminders)

Auth, co-edit, image uploads, game logic, multi-tenant, Canva Connect button, Autofill/Apps SDK, PPTX, pixel-perfect Canva clones.

---

*Produced by wayfinder map `programa-slides-brief`. Destination: this brief.*
