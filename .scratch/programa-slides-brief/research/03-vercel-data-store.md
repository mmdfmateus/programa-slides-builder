# Research: Vercel-friendly data store (no-auth personal app)

**Ticket:** [`issues/03-vercel-data-store.md`](../issues/03-vercel-data-store.md)  
**Question:** For a personal, no-auth Vercel app that needs a simple shared store for the song library and saved Programs, which Vercel-friendly options fit (cost, data shape, backups, public-URL risk), and what should the brief recommend as default?

**Product constraints (from map / CONTEXT):** single operator, no login, obscure URL acceptable, anyone with the URL can use the app; curated Song library (Songs + ordered Lyric chunks) and saved Programs (ordered Sections, some referencing Songs).

---

## Recommendation (default)

**Default: Neon Postgres via the Vercel Marketplace** (`vercel install neon` / dashboard Storage).

It matches the domain shape (relational Songs → Lyric chunks; Programs → Sections → Song refs), stays free at personal scale, has real recovery story (instant restore + `pg_dump`), and keeps credentials in server env vars so the store itself is not world-writable via a public object URL.

**Not recommended as the primary store:** Vercel Global Config (formerly Edge Config), public Vercel Blob as the only database, or Upstash Redis as the default (acceptable fallback if the brief later insists on schema-free JSON keys only).

---

## How Vercel frames storage today

Vercel’s own storage overview splits products into:

| Product | Role |
| --- | --- |
| **Vercel Blob** | Large file / object storage |
| **Global Config** | Ultra-low-latency, rarely written runtime config |
| **Marketplace storage** | Postgres, Redis/KV, NoSQL, etc. (Neon, Upstash, Supabase, …) |

Source: [Vercel Storage overview](https://vercel.com/docs/storage).

Marketplace installs inject credentials as project env vars and can bill through Vercel. Source: [Storage on Vercel Marketplace](https://vercel.com/docs/marketplace-storage).

Note: first-party `@vercel/postgres` / `@vercel/kv` are sunset; Marketplace Neon + Upstash Redis are the current paths (also reflected in Vercel agent storage guidance).

---

## Option comparison

### 1. Neon Postgres (Marketplace) — **recommended default**

**Fit for data shape**

- Vercel Marketplace positions Postgres for “structured data with ACID transactions, complex queries, and foreign keys.” Source: [Vercel Storage overview](https://vercel.com/docs/storage), [Marketplace storage](https://vercel.com/docs/marketplace-storage).
- Song library + Programs map cleanly to tables (songs, lyric_chunks, programs, sections) with ordering columns and FKs — matches `CONTEXT.md` without stuffing nested JSON into a single blob.

**Cost (personal / Hobby-scale)**

- Neon Free: `$0/month`; per project includes **0.5 GB storage**, **100 CU-hours** compute/month, **5 GB** public network transfer, up to **10 branches**, compute scales to zero after **5 min** idle (cannot disable on Free). Source: [Neon Free plan limits FAQ](https://neon.com/faqs/free-plan-limits-and-quotas), [Neon plans](https://neon.com/docs/introduction/plans).
- A song library + saved Programs for one community is typically well under 0.5 GB. Hitting Free caps suspends compute until the next billing period (data is not deleted). Source: same FAQ.
- Provisioning from Vercel: `vercel install neon` (supports `--plan free`). Source: [Marketplace storage](https://vercel.com/docs/marketplace-storage).

**Backups / recovery**

- **Instant restore** within a project **history window**: Free default/max **6 hours** (capped at 1 GB of history). Launch up to 7 days; Scale up to 30 days. Source: [History window](https://neon.com/docs/introduction/history-window), [Branching / restore](https://neon.com/docs/introduction/branching).
- Off-platform backup via **`pg_dump` / `pg_restore`** (use unpooled connection string). Source: [Backup with pg_dump](https://neon.com/docs/manage/backup-pg-dump).
- Branching for safe experiments / preview DBs. Source: [Branching](https://neon.com/docs/introduction/branching).

**Public-URL / no-auth risk**

- DB credentials live in Vercel env vars; clients should only talk to your app APIs, not Neon directly. Source pattern: [Marketplace storage — secure connections](https://vercel.com/docs/marketplace-storage).
- **App-level risk remains:** with no auth, anyone who has the app URL can call mutating routes. That is product obscurity, not a Neon misconfiguration. Mitigations belong in the app (obscure deploy URL, optional shared secret header later, rate limits) — out of scope for choosing the store, but the brief should not pretend the DB adds auth.

**Trade-offs**

- Free plan **cold starts** after scale-to-zero (fine for prep tooling; first request after idle may be slower).
- Needs a thin schema/migrations story (acceptable for a brief default).
- Free instant-restore window is short — plan on periodic `pg_dump` or portable JSON export (map already lists backup/import as fog).

---

### 2. Upstash Redis (Marketplace) — acceptable alternate, not default

**Fit for data shape**

- Marketplace positions Redis for caching, sessions, rate limiting, leaderboards — not as the primary relational model. Source: [Vercel Storage overview](https://vercel.com/docs/storage), [Marketplace storage](https://vercel.com/docs/marketplace-storage).
- You *can* store JSON documents under keys (`library`, `program:{id}`), but listing/filtering/updating nested Lyric chunks becomes app-side JSON merge, with weaker integrity than SQL FKs/transactions.

**Cost**

- Free: **256 MB** max data, **500K commands/month**, **10 GB** bandwidth. Pay-as-you-go: `$0.20` / 100K commands, first 1 GB storage free then `$0.25`/GB. Source: [Upstash Redis pricing](https://upstash.com/docs/redis/overall/pricing) (canonical pricing page mirrored at [upstash.com/pricing/redis](https://upstash.com/pricing/redis)).
- Personal usage likely stays on Free unless chatty polling or huge documents.

**Backups / durability**

- Persistence always on: every write to memory **and** cloud block storage; eviction from memory does not delete disk copy. Free lacks multi-instance redundancy that paid tiers add. Source: [Upstash Durable Storage](https://upstash.com/docs/redis/features/durability).
- No Neon-style point-in-time restore window documented as a first-class operator feature; treat portable export as the recovery plan.

**Public-URL risk**

- Same pattern: Redis URL/token in server env only. REST API is powerful if those secrets leak.
- Strong consistency is **No** on Free/standard plans per Upstash’s feature matrix. Source: [Upstash Redis pricing](https://upstash.com/docs/redis/overall/pricing).

**When to prefer over Neon**

- Explicit desire for zero SQL / single-document JSON store and willingness to own merge/conflict logic in app code.

---

### 3. Vercel Blob — files / exports, not the primary library DB

**Fit for data shape**

- Documented for images, videos, large files, S3-like object storage — not relational app state. Source: [Vercel Blob](https://vercel.com/docs/vercel-blob), [Storage overview](https://vercel.com/docs/storage).
- Docs allow mutable JSON blobs with short `cacheControlMaxAge`, but warn about CDN/browser cache: updates can take **up to ~60s** to propagate; best practice is often treat blobs as immutable. Source: [Vercel Blob](https://vercel.com/docs/vercel-blob) (caching / overwriting sections).

**Cost**

- Hobby includes roughly **1 GB** storage, **10k** simple ops, **2k** advanced ops, **10 GB** Blob data transfer; exceeding Hobby limits blocks access until the window resets (no overage billing on Hobby). Source: [Blob usage and pricing](https://vercel.com/docs/storage/vercel-blob/usage-and-pricing).

**Backups**

- No built-in DB-style PITR; durability is object storage. Operator must copy/list blobs for backups.

**Public-URL risk**

- **Public store:** anyone with the blob URL can **read**. Source: [Vercel Blob](https://vercel.com/docs/vercel-blob).
- **Private store:** reads need auth / `get()` via Functions — better for sensitive JSON, but still not a database (no query/transactions). Source: [Private storage](https://vercel.com/docs/vercel-blob/private-storage), overview table on [Vercel Blob](https://vercel.com/docs/vercel-blob).
- Write always requires a Blob token; do not expose read-write tokens to the browser for a shared mutable library.

**Role in this product**

- Optional later for **exported PDFs** or static assets — not the default store for Song library + Programs.

---

### 4. Global Config (formerly Edge Config) — **reject for this use case**

**Why it fails the brief**

- Intended for feature flags, redirects, IP block lists — data **read often, updated infrequently**. Source: [Global Config](https://vercel.com/docs/global-config), [Storage overview](https://vercel.com/docs/storage).
- **Max store size 1 MB**; write propagation **up to 10 seconds** globally; docs say avoid frequently updated data. Source: [Global Config limits](https://vercel.com/docs/global-config/global-config-limits).
- Editing songs/programs throughout prep would fight write latency, size caps, and write pricing/ops model.
- Hobby: **1** store total. Source: same limits page.
- Backups exist (7 days Hobby / 90 Pro) for config versions — irrelevant if the product model does not fit.

---

### 5. Supabase (Marketplace) — optional, usually overkill

- Marketplace lists Supabase as Postgres + auth + realtime + storage. Source: [Marketplace storage](https://vercel.com/docs/marketplace-storage).
- Auth/realtime are out of scope for this product. Prefer Neon unless the brief later wants Supabase-specific features.

---

## Public-URL risk (cross-cutting)

| Layer | Risk | Mitigation |
| --- | --- | --- |
| Deployed app (no auth) | Anyone with URL can use / mutate | Obscure URL (accepted); keep mutating APIs server-side; optional future shared secret |
| Neon / Upstash credentials | Full data access if leaked | Env vars only; never `NEXT_PUBLIC_*` for DB URLs/tokens |
| Public Blob JSON | Library readable if URL guessed/leaked | Prefer private Blob or don’t store primary data in Blob |
| Global Config read token | Config readable | N/A if unused |

Obscure URL does **not** replace backups: a mistaken wipe via the open UI is as bad as a breach. Prefer Neon + portable export (fog item already on the map).

---

## What the brief should say

1. **Default data store: Neon Postgres** provisioned through **Vercel Marketplace**, accessed only from server/runtime with Marketplace-injected env vars.
2. Model Song library and Programs as **relational tables** aligned with `CONTEXT.md` (not a single public JSON file).
3. Treat **Upstash Redis** as a fallback only if deliberately choosing a document/KV design.
4. Use **Vercel Blob** later for file artifacts (e.g. PDF exports), not as the system of record.
5. **Do not** use Global Config / Edge Config for library or Program state.
6. Call out **no-auth risk** explicitly: store choice does not provide access control; plan obscure URL + backups/`pg_dump` or export/import.

---

## Sources (primary)

- [Vercel Storage overview](https://vercel.com/docs/storage)
- [Storage on Vercel Marketplace](https://vercel.com/docs/marketplace-storage)
- [Vercel Blob](https://vercel.com/docs/vercel-blob)
- [Vercel Blob usage and pricing](https://vercel.com/docs/storage/vercel-blob/usage-and-pricing)
- [Vercel Blob private storage](https://vercel.com/docs/vercel-blob/private-storage)
- [Vercel Global Config](https://vercel.com/docs/global-config)
- [Global Config limits and pricing](https://vercel.com/docs/global-config/global-config-limits)
- [Neon Free plan limits](https://neon.com/faqs/free-plan-limits-and-quotas)
- [Neon plans](https://neon.com/docs/introduction/plans)
- [Neon history window / instant restore](https://neon.com/docs/introduction/history-window)
- [Neon branching](https://neon.com/docs/introduction/branching)
- [Neon pg_dump backups](https://neon.com/docs/manage/backup-pg-dump)
- [Upstash Redis pricing](https://upstash.com/docs/redis/overall/pricing)
- [Upstash durable storage](https://upstash.com/docs/redis/features/durability)
