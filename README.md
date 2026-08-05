# programa-slides-builder

Web app to assemble COMU JOVEM worship **programas** and export projection PDFs.

- **PRD:** [`.scratch/programa-slides-brief/PRD.md`](.scratch/programa-slides-brief/PRD.md)
- **Domain:** [`CONTEXT.md`](CONTEXT.md)
- **Song seed:** [`data/song-library-seed.json`](data/song-library-seed.json)

## Dev

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without `DATABASE_URL`, data lives in local PGlite (`.data/`). First Biblioteca/Programas load seeds ~110 songs from the cifras JSON.

For Neon (Vercel production): set `DATABASE_URL` (see `.env.example`).

## Stack

Next.js · shadcn · Drizzle · Neon (or local PGlite) · `@react-pdf/renderer`
