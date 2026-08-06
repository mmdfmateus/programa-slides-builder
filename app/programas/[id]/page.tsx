export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { ProgramBuilder } from "@/components/program-builder";
import { getProgramWithSections } from "@/lib/db/programs";
import { listSongsWithChunks } from "@/lib/db/songs";

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [program, songs] = await Promise.all([
    getProgramWithSections(id),
    listSongsWithChunks(),
  ]);
  if (!program) notFound();

  return (
    <ProgramBuilder
      programId={program.id}
      initialName={program.name}
      initialSections={program.sections.map((s) => ({
        id: s.id,
        type: s.type,
        payload: s.payload ?? {},
      }))}
      songs={songs}
    />
  );
}
