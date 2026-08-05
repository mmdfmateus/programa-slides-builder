"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createProgram,
  deleteProgram,
  renameProgram,
  saveProgramSections,
} from "@/lib/db/programs";
import type { SectionPayload, SectionType } from "@/lib/db/schema";

export async function createProgramAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim() || "Novo programa";
  const id = await createProgram(name);
  revalidatePath("/programas");
  redirect(`/programas/${id}`);
}

export async function renameProgramAction(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Nome obrigatório");
  await renameProgram(id, name);
  revalidatePath("/programas");
  revalidatePath(`/programas/${id}`);
}

export async function deleteProgramAction(id: string) {
  await deleteProgram(id);
  revalidatePath("/programas");
  redirect("/programas");
}

export async function saveSectionsAction(
  programId: string,
  sectionsJson: string,
) {
  const parsed = JSON.parse(sectionsJson) as Array<{
    id?: string;
    type: SectionType;
    payload: SectionPayload;
  }>;
  await saveProgramSections(programId, parsed);
  revalidatePath(`/programas/${programId}`);
  revalidatePath("/programas");
}
