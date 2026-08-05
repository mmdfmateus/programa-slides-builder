export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgramEditor } from "@/components/program-editor";
import { getProgramWithSections } from "@/lib/db/programs";
import { listSongs } from "@/lib/db/songs";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [program, songs] = await Promise.all([
    getProgramWithSections(id),
    listSongs(),
  ]);
  if (!program) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Link
          href="/programas"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-fit px-0")}
        >
          ← Programas
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{program.name}</h1>
      </div>
      <ProgramEditor
        programId={program.id}
        initialName={program.name}
        initialSections={program.sections.map((s) => ({
          id: s.id,
          type: s.type,
          payload: s.payload ?? {},
        }))}
        songs={songs.map((s) => ({ id: s.id, title: s.title }))}
      />
    </div>
  );
}
