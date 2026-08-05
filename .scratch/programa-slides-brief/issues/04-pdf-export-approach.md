Type: research
Status: resolved
Blocked by:

## Question

How should a Vercel-hosted web app generate a projection-ready PDF slideshow (16:9, title / lyric / marker / blank layouts) — which approaches are realistic for this stack, and what should the brief recommend as the default export path?

## Answer

**Default: `@react-pdf/renderer`** with custom **960×540 pt** (16:9 widescreen) pages — one page per Slide (title / lyric / marker / blank). Pure JS; runs in a Vercel Function (`renderToBuffer` / `renderToStream`) or in the browser (`PDFDownloadLink` / `BlobProvider`). No Chromium binary for v1.

Realistic alternatives: **pdf-lib**/PDFKit (imperative, good utilities, weaker lyric flow); **puppeteer-core + `@sparticuz/chromium-min`** (HTML/CSS fidelity; Vercel-documented but heavy — escalate only if CSS-parity is required). Watch the **4.5 MB** function body limit (stream or Blob for large programas).

Full findings: [research/04-pdf-export-approach.md](../research/04-pdf-export-approach.md)
