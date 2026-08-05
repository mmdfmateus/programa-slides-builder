"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, newId } from "@/lib/db";
import { lyricChunks, songs } from "@/lib/db/schema";

export async function createSongAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Título obrigatório");
  const db = await getDb();
  const id = newId();
  await db.insert(songs).values({ id, title });
  await db.insert(lyricChunks).values({
    id: newId(),
    songId: id,
    position: 0,
    text: "",
  });
  revalidatePath("/biblioteca");
  redirect(`/biblioteca/${id}`);
}

export async function updateSongAction(songId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Título obrigatório");
  const chunkTexts = formData.getAll("chunk").map((v) => String(v));

  const db = await getDb();
  await db
    .update(songs)
    .set({ title, updatedAt: new Date() })
    .where(eq(songs.id, songId));
  await db.delete(lyricChunks).where(eq(lyricChunks.songId, songId));
  const nonEmpty = chunkTexts.length ? chunkTexts : [""];
  await db.insert(lyricChunks).values(
    nonEmpty.map((text, position) => ({
      id: newId(),
      songId,
      position,
      text,
    })),
  );
  revalidatePath("/biblioteca");
  revalidatePath(`/biblioteca/${songId}`);
}

export async function deleteSongAction(songId: string) {
  const db = await getDb();
  await db.delete(songs).where(eq(songs.id, songId));
  revalidatePath("/biblioteca");
  redirect("/biblioteca");
}
