"use client";

import { useState } from "react";
import { deleteSongAction, updateSongAction } from "@/app/actions/songs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type Chunk = { id: string; text: string };

export function SongEditor({
  songId,
  initialTitle,
  initialChunks,
}: {
  songId: string;
  initialTitle: string;
  initialChunks: Chunk[];
}) {
  const [title, setTitle] = useState(initialTitle);
  const [chunks, setChunks] = useState(
    initialChunks.length ? initialChunks : [{ id: "new-0", text: "" }],
  );

  function updateChunk(index: number, text: string) {
    setChunks((prev) => prev.map((c, i) => (i === index ? { ...c, text } : c)));
  }

  function addChunk(after?: number) {
    setChunks((prev) => {
      const next = [...prev];
      const at = after == null ? next.length : after + 1;
      next.splice(at, 0, { id: `new-${crypto.randomUUID()}`, text: "" });
      return next;
    });
  }

  function removeChunk(index: number) {
    setChunks((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  function moveChunk(index: number, dir: -1 | 1) {
    setChunks((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        action={updateSongAction.bind(null, songId)}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="title">Título</Label>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Label>Trechos (um por slide)</Label>
            <Button type="button" variant="outline" size="sm" onClick={() => addChunk()}>
              Adicionar trecho
            </Button>
          </div>
          {chunks.map((chunk, index) => (
            <div key={chunk.id} className="flex flex-col gap-2 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Trecho {index + 1}</span>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => moveChunk(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => moveChunk(index, 1)}
                    disabled={index === chunks.length - 1}
                  >
                    ↓
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => addChunk(index)}
                  >
                    +
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeChunk(index)}
                    disabled={chunks.length <= 1}
                  >
                    Remover
                  </Button>
                </div>
              </div>
              <Textarea
                name="chunk"
                rows={4}
                value={chunk.text}
                onChange={(e) => updateChunk(index, e.target.value)}
                placeholder="Letra deste slide"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit">Salvar</Button>
        </div>
      </form>

      <form action={deleteSongAction.bind(null, songId)}>
        <Button type="submit" variant="destructive">
          Excluir música
        </Button>
      </form>
    </div>
  );
}
