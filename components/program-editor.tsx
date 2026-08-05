"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import {
  deleteProgramAction,
  renameProgramAction,
  saveSectionsAction,
} from "@/app/actions/programs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  SECTION_TYPE_LABELS,
  type SectionType,
} from "@/lib/domain/slides";
import type { SectionPayload } from "@/lib/db/schema";

export type EditorSection = {
  id: string;
  type: SectionType;
  payload: SectionPayload;
};

type SongOption = { id: string; title: string };

function SortableSection({
  section,
  songs,
  onChange,
  onRemove,
}: {
  section: EditorSection;
  songs: SongOption[];
  onChange: (next: EditorSection) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex flex-col gap-3 rounded-xl border bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="cursor-grab rounded-md border px-2 py-1 text-xs text-muted-foreground active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          Arrastar
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {SECTION_TYPE_LABELS[section.type]}
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
            Remover
          </Button>
        </div>
      </div>

      {section.type === "opening" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>Comunidade</Label>
            <Input
              value={section.payload.communityName ?? "COMU JOVEM"}
              onChange={(e) =>
                onChange({
                  ...section,
                  payload: { ...section.payload, communityName: e.target.value },
                })
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Subtítulo (opcional)</Label>
            <Input
              value={section.payload.subtitle ?? ""}
              onChange={(e) =>
                onChange({
                  ...section,
                  payload: { ...section.payload, subtitle: e.target.value },
                })
              }
            />
          </div>
        </div>
      ) : null}

      {section.type === "song" ? (
        <div className="flex flex-col gap-1.5">
          <Label>Música da biblioteca</Label>
          <select
            className="h-9 rounded-3xl border border-transparent bg-input/50 px-3 text-sm"
            value={section.payload.songId ?? ""}
            onChange={(e) =>
              onChange({
                ...section,
                payload: { ...section.payload, songId: e.target.value || undefined },
              })
            }
          >
            <option value="">Selecione…</option>
            {songs.map((song) => (
              <option key={song.id} value={song.id}>
                {song.title}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {section.type === "announcements" || section.type === "game" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>Título</Label>
            <Input
              value={
                section.payload.title ??
                (section.type === "announcements" ? "RECADOS" : "BRINCADEIRA")
              }
              onChange={(e) =>
                onChange({
                  ...section,
                  payload: { ...section.payload, title: e.target.value },
                })
              }
            />
          </div>
          {section.type === "game" ? (
            <div className="flex flex-col gap-1.5">
              <Label>Rótulo opcional</Label>
              <Input
                value={section.payload.label ?? ""}
                placeholder="Ex: NÃO PODE"
                onChange={(e) =>
                  onChange({
                    ...section,
                    payload: { ...section.payload, label: e.target.value },
                  })
                }
              />
            </div>
          ) : null}
          <p className="text-xs text-muted-foreground sm:col-span-2">
            Exporta 1 slide em branco depois do título (para imagens no Canva).
          </p>
        </div>
      ) : null}

      {section.type === "moment" ? (
        <div className="flex flex-col gap-1.5">
          <Label>Texto do momento</Label>
          <Input
            value={section.payload.title ?? ""}
            placeholder="TEMPO DE ORAÇÃO"
            onChange={(e) =>
              onChange({
                ...section,
                payload: { ...section.payload, title: e.target.value },
              })
            }
          />
        </div>
      ) : null}
    </div>
  );
}

export function ProgramEditor({
  programId,
  initialName,
  initialSections,
  songs,
}: {
  programId: string;
  initialName: string;
  initialSections: EditorSection[];
  songs: SongOption[];
}) {
  const [name, setName] = useState(initialName);
  const [sections, setSections] = useState(initialSections);
  const [pending, startTransition] = useTransition();
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ids = useMemo(() => sections.map((s) => s.id), [sections]);

  const persist = useCallback(
    (next: EditorSection[]) => {
      setSaveState("saving");
      startTransition(async () => {
        try {
          await saveSectionsAction(
            programId,
            JSON.stringify(
              next.map((s) => ({ id: s.id, type: s.type, payload: s.payload })),
            ),
          );
          setSaveState("saved");
        } catch (error) {
          console.error(error);
          toast.error("Falha ao salvar seções");
          setSaveState("idle");
        }
      });
    },
    [programId],
  );

  useEffect(() => {
    const handle = setTimeout(() => {
      persist(sections);
    }, 500);
    return () => clearTimeout(handle);
  }, [sections, persist]);

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setSections((prev) => {
      const oldIndex = prev.findIndex((s) => s.id === active.id);
      const newIndex = prev.findIndex((s) => s.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  }

  function addSection(type: SectionType) {
    const payload: SectionPayload =
      type === "opening"
        ? { communityName: "COMU JOVEM" }
        : type === "announcements"
          ? { title: "RECADOS" }
          : type === "game"
            ? { title: "BRINCADEIRA" }
            : type === "moment"
              ? { title: "TEMPO DE ORAÇÃO" }
              : {};
    setSections((prev) => [
      ...prev,
      { id: crypto.randomUUID(), type, payload },
    ]);
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        action={renameProgramAction.bind(null, programId)}
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="name">Nome do programa</Label>
          <Input
            id="name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <Button type="submit" variant="outline">
          Renomear
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(SECTION_TYPE_LABELS) as SectionType[]).map((type) => (
          <Button
            key={type}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addSection(type)}
          >
            + {SECTION_TYPE_LABELS[type]}
          </Button>
        ))}
        <span className="text-xs text-muted-foreground">
          {saveState === "saving" || pending
            ? "Salvando…"
            : saveState === "saved"
              ? "Salvo"
              : null}
        </span>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {sections.map((section) => (
              <SortableSection
                key={section.id}
                section={section}
                songs={songs}
                onChange={(next) =>
                  setSections((prev) =>
                    prev.map((s) => (s.id === next.id ? next : s)),
                  )
                }
                onRemove={() =>
                  setSections((prev) => prev.filter((s) => s.id !== section.id))
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Alert>
        <AlertTitle>Exportar PDF</AlertTitle>
        <AlertDescription>
          Baixe o PDF e, se quiser editar/compartilhar/guardar no Canva, envie o
          arquivo pelo upload do Canva no computador (ideal para colar imagens nos
          slides em branco de Recados).
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap gap-2">
        <a
          href={`/api/export/${programId}`}
          className="inline-flex h-9 items-center justify-center rounded-4xl bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
        >
          Exportar PDF
        </a>
        <form action={deleteProgramAction.bind(null, programId)}>
          <Button type="submit" variant="destructive">
            Excluir programa
          </Button>
        </form>
      </div>
    </div>
  );
}
