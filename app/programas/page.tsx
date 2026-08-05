export const dynamic = "force-dynamic";

import Link from "next/link";
import { createProgramAction } from "@/app/actions/programs";
import { listPrograms } from "@/lib/db/programs";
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

export default async function ProgramasPage() {
  const programList = await listPrograms();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Programas</h1>
        <p className="text-sm text-muted-foreground">
          Monte a ordem do culto com blocos e exporte o PDF.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Novo programa</CardTitle>
          <CardDescription>Começa com uma abertura COMU JOVEM.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createProgramAction} className="flex flex-col gap-3 sm:flex-row">
            <Input
              name="name"
              placeholder="Ex: COMU 05/08"
              className="flex-1"
            />
            <Button type="submit">Criar</Button>
          </form>
        </CardContent>
      </Card>

      {programList.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>Nenhum programa ainda</EmptyTitle>
            <EmptyDescription>Crie o primeiro para começar.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {programList.map((program) => (
            <li key={program.id}>
              <Link
                href={`/programas/${program.id}`}
                className="flex items-center justify-between rounded-lg border px-4 py-3 hover:bg-muted/40"
              >
                <span className="font-medium">{program.name}</span>
                <span className="text-xs text-muted-foreground">
                  {program.updatedAt.toLocaleString("pt-BR")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
