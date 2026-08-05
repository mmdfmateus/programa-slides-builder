import { asc, desc, eq } from "drizzle-orm";
import { getDb, newId } from "./index";
import {
  lyricChunks,
  programs,
  sections,
  songs,
  type SectionPayload,
  type SectionType,
} from "./schema";
import { seedSongsIfEmpty } from "./songs";

export async function listPrograms() {
  const db = await getDb();
  await seedSongsIfEmpty();
  return db.select().from(programs).orderBy(desc(programs.updatedAt));
}

export async function createProgram(name: string) {
  const db = await getDb();
  const id = newId();
  await db.insert(programs).values({ id, name });
  // Default opening section
  await db.insert(sections).values({
    id: newId(),
    programId: id,
    position: 0,
    type: "opening",
    payload: { communityName: "COMU JOVEM" },
  });
  return id;
}

export async function renameProgram(id: string, name: string) {
  const db = await getDb();
  await db
    .update(programs)
    .set({ name, updatedAt: new Date() })
    .where(eq(programs.id, id));
}

export async function deleteProgram(id: string) {
  const db = await getDb();
  await db.delete(programs).where(eq(programs.id, id));
}

export async function getProgramWithSections(id: string) {
  const db = await getDb();
  const [program] = await db.select().from(programs).where(eq(programs.id, id));
  if (!program) return null;
  const programSections = await db
    .select()
    .from(sections)
    .where(eq(sections.programId, id))
    .orderBy(asc(sections.position));
  return { ...program, sections: programSections };
}

export async function saveProgramSections(
  programId: string,
  nextSections: Array<{
    id?: string;
    type: SectionType;
    payload: SectionPayload;
  }>,
) {
  const db = await getDb();
  await db.delete(sections).where(eq(sections.programId, programId));
  if (nextSections.length) {
    await db.insert(sections).values(
      nextSections.map((section, position) => ({
        id: section.id ?? newId(),
        programId,
        position,
        type: section.type,
        payload: section.payload,
      })),
    );
  }
  await db
    .update(programs)
    .set({ updatedAt: new Date() })
    .where(eq(programs.id, programId));
}

export async function getProgramForExport(id: string) {
  const program = await getProgramWithSections(id);
  if (!program) return null;

  const db = await getDb();
  const songIds = program.sections
    .map((s) => s.payload.songId)
    .filter((x): x is string => Boolean(x));

  const songMap = new Map<string, { title: string; chunks: string[] }>();
  for (const songId of songIds) {
    const [song] = await db.select().from(songs).where(eq(songs.id, songId));
    if (!song) continue;
    const chunks = await db
      .select()
      .from(lyricChunks)
      .where(eq(lyricChunks.songId, songId))
      .orderBy(asc(lyricChunks.position));
    songMap.set(songId, {
      title: song.title,
      chunks: chunks.map((c) => c.text),
    });
  }

  return {
    program,
    expandable: program.sections.map((section) => ({
      type: section.type,
      payload: section.payload,
      song: section.payload.songId
        ? songMap.get(section.payload.songId) ?? null
        : null,
    })),
  };
}
