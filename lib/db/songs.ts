import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { count, eq, asc } from "drizzle-orm";
import { getDb, newId } from "./index";
import { lyricChunks, songs } from "./schema";

type SeedFile = {
  songs: Array<{
    sourceNumber: number;
    title: string;
    lyricChunks: string[];
  }>;
};

export async function seedSongsIfEmpty() {
  const db = await getDb();
  const [{ value }] = await db.select({ value: count() }).from(songs);
  if (value > 0) return { inserted: 0, skipped: true };

  const raw = await readFile(
    join(process.cwd(), "data/song-library-seed.json"),
    "utf8",
  );
  const seed = JSON.parse(raw) as SeedFile;

  let inserted = 0;
  for (const song of seed.songs) {
    const songId = newId();
    await db.insert(songs).values({
      id: songId,
      title: song.title,
      sourceNumber: song.sourceNumber,
    });
    if (song.lyricChunks.length) {
      await db.insert(lyricChunks).values(
        song.lyricChunks.map((text, position) => ({
          id: newId(),
          songId,
          position,
          text,
        })),
      );
    }
    inserted += 1;
  }

  return { inserted, skipped: false };
}

export async function listSongs() {
  const db = await getDb();
  await seedSongsIfEmpty();
  return db.select().from(songs).orderBy(songs.title);
}

export async function getSongWithChunks(id: string) {
  const db = await getDb();
  const [song] = await db.select().from(songs).where(eq(songs.id, id));
  if (!song) return null;
  const chunks = await db
    .select()
    .from(lyricChunks)
    .where(eq(lyricChunks.songId, id))
    .orderBy(lyricChunks.position);
  return { ...song, chunks };
}

export async function listSongsWithChunks() {
  const db = await getDb();
  await seedSongsIfEmpty();
  const allSongs = await db.select().from(songs).orderBy(songs.title);
  const allChunks = await db
    .select()
    .from(lyricChunks)
    .orderBy(asc(lyricChunks.songId), asc(lyricChunks.position));

  const chunksBySong = new Map<string, string[]>();
  for (const chunk of allChunks) {
    const list = chunksBySong.get(chunk.songId) ?? [];
    list.push(chunk.text);
    chunksBySong.set(chunk.songId, list);
  }

  return allSongs.map((song) => ({
    id: song.id,
    title: song.title,
    chunks: chunksBySong.get(song.id) ?? [],
  }));
}
