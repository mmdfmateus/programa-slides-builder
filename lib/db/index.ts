import { neon } from "@neondatabase/serverless";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import * as schema from "./schema";

export type Db = ReturnType<typeof createDb>;

declare global {
  // eslint-disable-next-line no-var
  var __psbDb: Db | undefined;
  // eslint-disable-next-line no-var
  var __psbPglite: PGlite | undefined;
  // eslint-disable-next-line no-var
  var __psbMigrated: boolean | undefined;
}

function createDb() {
  const url = process.env.DATABASE_URL;
  if (url) {
    return drizzleNeon({ client: neon(url), schema });
  }

  // Local/dev default: PGlite on disk. Prefer Neon (DATABASE_URL) on Vercel.
  const dir = join(process.cwd(), ".data");
  mkdirSync(dir, { recursive: true });
  const client = global.__psbPglite ?? new PGlite(join(dir, "local-pg"));
  global.__psbPglite = client;
  return drizzlePglite({ client, schema });
}

async function ensureSchema(db: Db) {
  if (global.__psbMigrated) return;

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS songs (
      id text PRIMARY KEY,
      title text NOT NULL,
      source_number integer,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS lyric_chunks (
      id text PRIMARY KEY,
      song_id text NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
      position integer NOT NULL,
      text text NOT NULL
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS programs (
      id text PRIMARY KEY,
      name text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS sections (
      id text PRIMARY KEY,
      program_id text NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
      position integer NOT NULL,
      type text NOT NULL,
      payload jsonb NOT NULL DEFAULT '{}'::jsonb
    )
  `);

  global.__psbMigrated = true;
}

export async function getDb() {
  const db = global.__psbDb ?? createDb();
  if (process.env.NODE_ENV !== "production") {
    global.__psbDb = db;
  }
  await ensureSchema(db);
  return db;
}

export function newId() {
  return crypto.randomUUID();
}
