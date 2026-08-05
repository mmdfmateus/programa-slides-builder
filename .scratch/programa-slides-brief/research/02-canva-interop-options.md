# Research: Canva interop options for externally generated worship slideshows

**Ticket:** [`issues/02-canva-interop-options.md`](../issues/02-canva-interop-options.md)  
**Question:** What does Canva currently offer for bringing an externally generated worship slideshow into Canva for small edits, sharing, and storing (import formats, APIs, Connect, PDF/PPTX upload, limitations)? Summarize options with trade-offs so we can prioritize the Canva convenience path in the brief.

**Product constraints (from map / CONTEXT):** PDF is a valid primary deliverable; Canva is a convenience preference (edit / share / store), not rebuilding Canva; single operator; blank slides intentionally left for later fill-in in Canva (e.g. Recados images).

---

## Recommendation (for the brief)

1. **Keep PDF as the primary Export.** It already serves projection and is a first-class Canva import format (manual upload and Connect Design Import).
2. **Default Canva path for v1: operator uploads the PDF (or optional PPTX) into Canva on desktop** — zero OAuth, matches “not rebuilding Canva.” Document the known fidelity limits.
3. **If productizing “Open in Canva” later: Canva Connect Design Import** (`POST /v1/imports` or URL import) for PDF and/or PPTX, then hand the user the temporary `edit_url` (return-navigation optional). **Do not prioritize Autofill / Brand Templates or Apps SDK Data Connectors** for this workflow — wrong shape (template field fill / data connectors, not “import our generated deck”) and Autofill production use requires Canva Enterprise.

---

## Manual import (no API)

Canva Help lists PDF and PowerPoint among importable file types under [Import files](https://www.canva.com/help/import-files/). Uploaded PDF/PPTX/CSV are **converted into Canva Designs**; the original binary is **not kept**, but the design can be re-exported (PDF, PNG, MP4, etc.) from the editor. Converted imports count toward account storage. Source: [Manage uploads](https://www.canva.com/help/manage-uploads/).

### A. Import PDF

| Detail | Official guidance |
| --- | --- |
| Where | Homepage, editor, or PDF editor/converter pages on **canva.com via desktop browser** |
| Limits | Up to **500 pages**, up to **300 MB**, up to **1,400 elements/images** per file |
| Editability | Text + images can be broken apart for editing; **scans** become a flat/merged image (not editable as separate text/elements) |
| Docs caveat | Upload requirements also state PDF pages become **individual images in an A4 document**, not Docs-style editable text |

Sources: [Import PDFs](https://www.canva.com/help/pdf-import/), [Upload formats and requirements](https://www.canva.com/help/upload-formats-requirements/).

**Trade-offs for this product:** Matches the primary PDF Export with no extra format work. Good for store/share and light touch-ups; **weak if the operator needs reliable per-lyric text edits** (especially if export is image-heavy or scan-like). Desktop-browser friction for import UX.

### B. Import PowerPoint (PPT / PPTX)

| Detail | Official guidance |
| --- | --- |
| Where | **Desktop browser only**; described as an **early / beta** conversion feature |
| Types / size | `.ppt` / `.pptx` (also `.potx`, `.ppsm` in size notes); **100 MB** (`.ppt`) / **300 MB** (`.pptx` etc.) |
| Slides | Up to **300** pages/slides; up to **1,400** elements/images |
| Dropped content | Charts, SmartArt, 3D objects, WordArt ignored; pattern fills called out in upload requirements |
| Fonts / images | Font matching best-effort; raster images don’t become recolorable vectors |

Sources: [Import PowerPoint presentations](https://www.canva.com/help/powerpoint-import/), [Upload formats and requirements](https://www.canva.com/help/upload-formats-requirements/).

**Trade-offs:** Usually better **editable text/elements** than PDF for a text-forward worship deck — but requires generating PPTX in addition to (or instead of) PDF, beta fidelity, and same desktop-only manual import.

### C. Other manual paths (lower relevance)

- **Google Slides** via Google Drive connect — only if the app exported to Google Slides, which is out of scope. Source: linked from [Import files](https://www.canva.com/help/import-files/) / Google Slides import Help.
- **Images / video uploads** — media library assets, not a multi-page slideshow import. Source: [Upload formats and requirements](https://www.canva.com/help/upload-formats-requirements/).

---

## Canva Connect APIs (programmatic)

Docs live at [canva.dev Connect overview](https://www.canva.dev/docs/connect/). Integrations can be public (Canva review) or private (Canva Enterprise team). Connect can create/sync assets and designs and support return navigation between an external app and the Canva editor.

### D. Design Import API — **best Connect fit for “bring our file into Canva”**

Import an external file as a **new Canva design** via async jobs:

- Binary: `POST https://api.canva.com/rest/v1/imports` ([Create design import job](https://www.canva.dev/docs/connect/api-reference/design-imports/create-design-import-job/))
- From URL: [Create URL import job](https://www.canva.dev/docs/connect/api-reference/design-imports/create-url-import-job/)

**Supported types include PDF and Microsoft PowerPoint** (`.pdf`, `.ppt`, `.pptx`), plus Word, Keynote, Affinity, Photoshop, etc. Size/format limits defer to Help upload requirements. Source: [Design imports overview](https://www.canva.dev/docs/connect/api-reference/design-imports/).

On success, the job returns design metadata including temporary **`edit_url` / `view_url`** (30-day, requesting-user only) for return-navigation workflows. Large imports **may split into multiple designs**. Scope: `design:content:write`. Rate limit: 20 req/min/user. Example metadata uses `mime_type: application/pdf`. Sources: [Create design import job](https://www.canva.dev/docs/connect/api-reference/design-imports/create-design-import-job/), [Return navigation guide](https://www.canva.dev/docs/connect/return-navigation-guide/).

**Trade-offs:** Enables a productized “Send to Canva” / “Open in Canva” without asking the operator to find the upload UI — but needs OAuth, integration setup, and **inherits the same conversion fidelity limits as manual import**. Overkill if manual upload is enough for one operator.

### E. Assets API + Create design — **not a deck importer**

- **Assets:** upload **images and videos only** (e.g. JPEG/PNG ≤ 50 MB; video ≤ 500 MB). Source: [Assets overview](https://www.canva.dev/docs/connect/api-reference/assets/).
- **Create design:** blank/preset design (including `presentation`) and optionally insert **one image asset**; not PDF/PPTX import. Blank designs unused for 7 days are permanently deleted. Source: [Create design](https://www.canva.dev/docs/connect/api-reference/designs/create-design/).

**Trade-offs:** Could stitch page images into a presentation with extra work; worse fidelity and more complexity than Design Import of PDF/PPTX.

### F. Autofill (Brand Templates) — **wrong tool for this ticket**

Autofill populates Brand Template (or preview: existing design) data fields (text, images, charts, sheets). **Production Autofill requires the acting user to be in a Canva Enterprise organization** (paid-plan trial quotas while developing). Source: [Create design autofill job](https://www.canva.dev/docs/connect/api-reference/autofills/create-design-autofill-job/).

**Trade-offs:** Useful if the product later maintained Canva-side templates with placeholders — not how “export generated programa → edit/share/store” is framed today, and Enterprise is a hard product constraint.

### G. Export API (outbound only)

After a design exists in Canva, Connect can export to PDF, PPTX, PNG, etc. Source: [Create design export job](https://www.canva.dev/docs/connect/api-reference/exports/create-design-export-job/). Relevant for round-trip sync later; **not** for bringing the app’s Export *into* Canva.

### H. Apps SDK / Data Connectors — **in-editor data, not deck handoff**

Apps SDK builds plugins **inside** Canva; Data Connectors pull structured data into Charts, Sheets, Bulk create, etc. Sources: [Connect overview (Apps SDK pointer)](https://www.canva.dev/docs/connect/), [Build with Data Connectors](https://www.canva.com/developers/build-with-data-connectors/).

**Trade-offs:** Does not replace PDF/PPTX import of a full worship slideshow.

---

## Option matrix (worship Export → Canva)

| Path | Edit | Share / store | Fit for v1 brief | Main cost |
| --- | --- | --- | --- | --- |
| Manual PDF upload | Limited / variable | Yes (as Canva Design) | **Best default** | Fidelity + desktop import UX |
| Manual PPTX upload | Often better text edit | Yes | Optional second Export | Extra generator + beta limits |
| Connect Design Import (PDF/PPTX) | Same as manual conversion | Yes + `edit_url` | Later convenience feature | OAuth / integration |
| Assets + Create presentation | Image pages only | Yes | Poor | Multi-page assembly burden |
| Autofill Brand Templates | Template fields only | Yes | Defer / out | Enterprise + template model |
| Apps SDK Data Connectors | N/A for full deck | N/A | Out | Wrong problem |

---

## Implications for the product brief

- **Do not block PDF Export on Canva perfection** — PDF remains the primary deliverable; Canva is post-export convenience.
- **Document operator reality:** drag PDF (or PPTX) into Canva on desktop → design lands in Projects for edit/share/present; original file not retained as binary.
- **If blank Recados slides are the main Canva work**, PDF import is enough (operator drops images onto blank pages); text-edit fidelity matters more for lyric tweaks.
- **Optional PPTX Export** only if grilling later shows operators need editable lyric text in Canva more than a second format costs.
- **Connect Design Import** is the credible API path when “Open in Canva” is worth building; Autofill/Apps SDK are not.

---

## Sources (primary)

- [Import files](https://www.canva.com/help/import-files/)
- [Import PDFs](https://www.canva.com/help/pdf-import/)
- [Import PowerPoint presentations](https://www.canva.com/help/powerpoint-import/)
- [Upload formats and requirements](https://www.canva.com/help/upload-formats-requirements/)
- [Manage uploads](https://www.canva.com/help/manage-uploads/)
- [Canva Connect overview](https://www.canva.dev/docs/connect/)
- [Design imports](https://www.canva.dev/docs/connect/api-reference/design-imports/)
- [Create design import job](https://www.canva.dev/docs/connect/api-reference/design-imports/create-design-import-job/)
- [Assets](https://www.canva.dev/docs/connect/api-reference/assets/)
- [Create design](https://www.canva.dev/docs/connect/api-reference/designs/create-design/)
- [Create design autofill job](https://www.canva.dev/docs/connect/api-reference/autofills/create-design-autofill-job/)
- [Create design export job](https://www.canva.dev/docs/connect/api-reference/exports/create-design-export-job/)
- [Return navigation guide](https://www.canva.dev/docs/connect/return-navigation-guide/)
- [Build with Data Connectors](https://www.canva.com/developers/build-with-data-connectors/)
