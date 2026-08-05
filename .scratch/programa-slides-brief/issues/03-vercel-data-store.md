Type: research
Status: resolved
Blocked by:

## Question

For a personal, no-auth web app hosted on Vercel that needs a simple shared data store for the song library and saved programas, which Vercel-friendly storage options fit (trade-offs on cost, shape of data, backups, and “anyone with the URL can use it”), and what should the brief recommend as the default?

## Answer

**Default: Neon Postgres via Vercel Marketplace.** It fits relational Songs / Lyric chunks / Programs / Sections, stays free at personal scale (0.5 GB, scale-to-zero), and has instant restore + `pg_dump`. Upstash Redis is a schema-free fallback; Blob is for file artifacts (e.g. PDFs later); Global Config / Edge Config is not for frequently updated library data. No-auth + obscure URL is an app concern—keep DB credentials server-only and plan portable backups.

Full write-up with citations: [`research/03-vercel-data-store.md`](../research/03-vercel-data-store.md)
