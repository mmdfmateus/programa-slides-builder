# PDF export approach (Vercel-hosted projection slideshow)

**Question:** How should a Vercel-hosted web app generate a projection-ready PDF slideshow (16:9, title / lyric / marker / blank layouts) — which approaches are realistic for this stack, and what should the brief recommend as the default export path?

**Date:** 2026-08-01

## Recommendation (default for the brief)

**Default: `@react-pdf/renderer` — programmatic React PDF, custom 16:9 page size, no Chromium binary.**

Generate one PDF page per Slide (title, lyric, marker, or blank) with `Page size={[960, 540]}` (widescreen 13.333″×7.5″ → 960×540 PDF points at 72 pt/in). Render on the server with `renderToBuffer` / `renderToStream` from a Vercel Function, or entirely in the browser via `PDFDownloadLink` / `BlobProvider` for the single-operator Export flow.

**Escalation (only if needed later):** HTML/CSS slide templates printed via `puppeteer-core` + `@sparticuz/chromium-min` (Vercel’s documented Puppeteer path), when pixel-parity with a full CSS preview is worth the binary/ops cost.

**Low-level alternative:** `pdf-lib` (or PDFKit) for imperative drawing / merge utilities — useful as a helper, not as the primary layout engine for lyric typography.

---

## Context from the brief

- Export expands a Program’s Sections into Slides and produces a downloadable PDF (`CONTEXT.md`: Export, Slide layouts).
- Projection-first 16:9; layouts are mostly large centered text and empty frames — not complex multi-column print reports.
- Host on Vercel; prefer approaches that fit serverless / Fluid Compute without fighting binary size for v1.

---

## Target geometry

PDF coordinates use **points** (1 pt = 1/72 in). A common widescreen presentation size is **13.333 × 7.5 in**, i.e. **960 × 540 pt**. All realistic libraries below accept a custom `[width, height]` in points.

---

## Approach comparison

### A. `@react-pdf/renderer` (recommended default)

| | |
|---|---|
| **What** | React renderer that builds PDFs on browser and server. |
| **16:9** | `Page` `size` accepts String, Array, Number, or Object; custom dimensions via array (`size={[960, 540]}`). Orientation prop also available. |
| **Layouts** | Compose `Document` → many `Page`s; `View` / `Text` / `Image` for title, lyric, marker; blank = empty styled page. |
| **Vercel fit** | Pure JS render path — no headless browser. Node helpers: `renderToBuffer`, `renderToStream`, `renderToFile`. Web helpers: `PDFDownloadLink`, `BlobProvider`. |
| **Fonts** | Built-ins (Helvetica, Times, Courier…). Custom TTF/WOFF via `Font.register` (needed for polished PT-BR typography). Variable OpenType fonts are not reliably supported. |

**Sources:** [react-pdf.org](https://react-pdf.org/), [Components / Page](https://react-pdf.org/components), [Node API](https://react-pdf.org/node), [Fonts](https://react-pdf.org/fonts)

**Pros for this product:** Small deploy footprint; maps cleanly to “one React component per layout”; works in a Route Handler or client-side download; Fluid Compute duration/memory are usually a non-issue for text slides.

**Cons:** Not full browser CSS — layout rules are a React-PDF subset (flex-like styling). Preview UI and PDF markup may diverge unless you share design tokens carefully. Lyric wrapping/hyphenation needs deliberate `Text` / hyphenation config.

---

### B. `pdf-lib` (low-level / utility)

| | |
|---|---|
| **What** | Create/modify PDFs in any JS environment; **no native dependencies**. |
| **16:9** | `pdfDoc.addPage([width, height])` in points (examples use e.g. `[350, 400]`, `[550, 750]`). |
| **Layouts** | Imperative `drawText`, `drawRectangle`, embed fonts/images. Manual line-breaking for lyrics. |
| **Vercel fit** | Excellent — tiny, serverless-friendly. Can also run in the browser. |

**Sources:** [pdf-lib.js.org](https://pdf-lib.js.org/), [Hopding/pdf-lib](https://github.com/Hopding/pdf-lib)

**Pros:** Precise page boxes; merge/split/copy pages; good for blanks and post-processing.

**Cons:** Weak as the primary lyric layout engine (no declarative text flow like React-PDF). Custom fonts need `@pdf-lib/fontkit`.

---

### C. PDFKit (imperative sibling)

| | |
|---|---|
| **What** | Stream-based PDF generation for Node and browser. |
| **16:9** | `size: [width, height]` in PDF points (72/in), or named sizes; `layout: 'landscape' \| 'portrait'`. |
| **Vercel fit** | Pure JS; pipe to HTTP response or Blob. |

**Sources:** [pdfkit.org getting started](http://pdfkit.org/docs/getting_started.html)

**Pros/cons:** Same niche as pdf-lib for from-scratch docs; less React-idiomatic than `@react-pdf/renderer` for a React app.

---

### D. Puppeteer / Playwright + `@sparticuz/chromium` (HTML → PDF)

| | |
|---|---|
| **What** | Render HTML/CSS slide pages in headless Chromium, then `page.pdf(...)`. |
| **Vercel official path** | Use `puppeteer-core` + `@sparticuz/chromium-min` because full `puppeteer` exceeds typical function bundle constraints; Vercel documents this for Next.js automation (screenshots; PDF is listed as a Puppeteer use case). |
| **Binary packaging** | `@sparticuz/chromium` ships Brotli Chromium; `-min` omits the binary and loads a hosted `chromium-pack` tar (remote URL or layer). Match Chromium major to Puppeteer’s supported revision. Recommend **≥512 MB RAM**, **1600 MB+ preferred**. |
| **Large bundles** | Standard uncompressed function size **250 MB**; **Large Functions** (beta) up to **5 GB** on Fluid Compute + Active CPU — relevant if shipping browser binaries. New projects eligible by default; existing may set `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`. |
| **Duration / memory** | Fluid Compute defaults: Hobby max **300s**; Pro/Ent higher. Memory Hobby **2 GB**, Pro/Ent up to **4 GB**. |
| **Response size** | Function request/response body max **4.5 MB** unless streaming or storing to Blob and returning a URL — multi-song programas may exceed 4.5 MB if returned as a single buffered body. |
| **Fonts on Lambda-like hosts** | Sparticuz notes AWS Lambda is not provisioned with font faces; package ships Open Sans (Latin/Greek/Cyrillic); extra fonts via layers/dirs. |
| **Accessible/tagged PDF** | Stock `@sparticuz/chromium` builds may need a **custom recompile** (`enable_pdf` / `enable_tagged_pdf`) for accessible tagged PDFs. |

**Sources:**

- [Deploying Puppeteer with Next.js on Vercel](https://vercel.com/kb/guide/deploying-puppeteer-with-nextjs-on-vercel)
- [Vercel Functions limits](https://vercel.com/docs/functions/limitations) (bundle, large functions, duration, memory, 4.5 MB body)
- [Fluid compute](https://vercel.com/docs/fluid-compute)
- [Bypass 4.5 MB body limit](https://vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions) (stream or Blob)
- [Sparticuz/chromium README](https://github.com/Sparticuz/chromium) (`-min`, RAM, fonts, accessible PDF FAQ)
- [Puppeteer `PDFOptions`](https://pptr.dev/api/puppeteer.pdfoptions) (`printBackground`, `preferCSSPageSize`, width/height/format, etc.)

**Pros:** One HTML/CSS design can power on-screen preview and export; strongest visual fidelity.

**Cons:** Operational weight (binary download/extract, cold start, memory, version pinning, fonts). Overkill for centered lyric/title slides. Tagged/a11y PDF path is non-trivial on stock Sparticuz builds.

---

### E. Client-only generation (any pure-JS library)

Run React-PDF / pdf-lib / PDFKit in the browser and trigger a download. Avoids server binaries entirely; fine for a no-auth single operator. Large Programs may stress mobile Safari memory — desktop-first prep (still foggy in the map) would favor this.

---

## Decision matrix (this brief)

| Criterion | React-PDF | pdf-lib | Chromium print |
|---|---|---|---|
| Realistic on Vercel serverless today | High | High | Medium (documented but heavy) |
| 16:9 custom pages | Yes | Yes | Yes (`width`/`height` or `@page`) |
| Title / lyric / marker / blank | Natural | Manual | Natural (HTML) |
| PT-BR fonts | Register TTF/WOFF | Embed + fontkit | System/webfonts + Lambda font gaps |
| Match live CSS preview | Approximate | No | Best |
| Ops / cold start | Low | Lowest | High |
| Response > 4.5 MB | Stream or client gen | Same | Same (Blob/stream) |

---

## Brief guidance (what to write into the product brief)

1. **Primary Export path:** `@react-pdf/renderer` with fixed **960×540 pt** pages; one page per Slide; shared layout components for title, lyric, marker, blank.
2. **Where it runs:** Prefer a Node Route Handler with `renderToBuffer`/`renderToStream`, **or** client-side `BlobProvider`/`PDFDownloadLink` if the Program JSON is already in the browser — both are Vercel-realistic. If the PDF may exceed **4.5 MB**, stream the response or write to **Vercel Blob** and return a download URL.
3. **Fonts:** Register embedded Latin fonts that cover Portuguese (not only built-in Helvetica) for projection clarity.
4. **Do not default to Puppeteer** for v1. Document it as an optional later path if layout fidelity to a CSS stage becomes a hard requirement.
5. **pdf-lib:** Optional utility (merge, stamp, inspect) — not the layout system of record.

---

## Open implementation details (out of scope for this ticket)

- Exact type scale, margins, and background treatment for COMU JOVEM look (layout-system ticket).
- Whether Export is sync download vs async Blob job.
- Desktop-vs-mobile prep surface (map fog).
