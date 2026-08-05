import { renderToBuffer } from "@react-pdf/renderer";
import { expandProgramToSlides } from "@/lib/domain/slides";
import { getProgramForExport } from "@/lib/db/programs";
import { ProgramPdfDocument } from "@/lib/pdf/document";

export async function GET(
  _request: Request,
  context: { params: Promise<{ programId: string }> },
) {
  const { programId } = await context.params;
  const data = await getProgramForExport(programId);
  if (!data) {
    return new Response("Programa não encontrado", { status: 404 });
  }

  const slides = expandProgramToSlides(data.expandable);
  if (!slides.length) {
    return new Response("Programa sem slides", { status: 400 });
  }

  const buffer = await renderToBuffer(
    <ProgramPdfDocument slides={slides} />,
  );

  const filename = `${data.program.name.replace(/[^\w\-]+/g, "_") || "programa"}.pdf`;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
