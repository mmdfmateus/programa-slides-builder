export const dynamic = "force-dynamic";

import Link from "next/link";
import { createSongAction } from "@/app/actions/songs";
import { listSongs } from "@/lib/db/songs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export default async function BibliotecaPage() {
  const songList = await listSongs();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Biblioteca</h1>
        <p className="text-sm text-muted-foreground">
          Músicas reutilizáveis com trechos (slides de letra).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nova música</CardTitle>
          <CardDescription>Depois você edita os trechos.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createSongAction} className="flex flex-col gap-3 sm:flex-row">
            <Input name="title" placeholder="Título da música" required className="flex-1" />
            <Button type="submit">Criar</Button>
          </form>
        </CardContent>
      </Card>

      {songList.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nenhuma música ainda</EmptyTitle>
            <EmptyDescription>
              Crie uma música ou rode o seed na primeira carga.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {songList.map((song) => (
            <li key={song.id}>
              <Link
                href={`/biblioteca/${song.id}`}
                className="flex items-center justify-between rounded-lg border px-4 py-3 hover:bg-muted/40"
              >
                <span className="font-medium">{song.title}</span>
                {song.sourceNumber != null ? (
                  <span className="text-xs text-muted-foreground">
                    #{song.sourceNumber}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
