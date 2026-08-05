export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { SongEditor } from "@/components/song-editor";
import { getSongWithChunks } from "@/lib/db/songs";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function SongPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const song = await getSongWithChunks(id);
  if (!song) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Link
            href="/biblioteca"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-fit px-0")}
          >
            ← Biblioteca
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{song.title}</h1>
        </div>
      </div>
      <SongEditor
        songId={song.id}
        initialTitle={song.title}
        initialChunks={song.chunks.map((c) => ({ id: c.id, text: c.text }))}
      />
    </div>
  );
}
