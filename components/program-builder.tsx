"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDownIcon,
  DownloadIcon,
  GripVerticalIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
  deleteProgramAction,
  renameProgramAction,
  saveSectionsAction,
} from "@/app/actions/programs";
import { DragScrollFade } from "@/components/drag-scroll-fade";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { SectionPayload } from "@/lib/db/schema";
import {
  expandProgramToSlides,
  SECTION_TYPE_LABELS,
  type SectionType,
  type Slide,
} from "@/lib/domain/slides";
import { cn } from "@/lib/utils";

export type BuilderSection = {
  id: string;
  type: SectionType;
  payload: SectionPayload;
};

export type BuilderSong = {
  id: string;
  title: string;
  chunks: string[];
};

const CARD_W = "w-80";
const CARD_H = "h-72";
const titleFieldClass =
  "h-auto min-h-0 w-full border-0 bg-transparent p-0 font-heading text-2xl font-medium leading-snug shadow-none focus-visible:ring-0";

function defaultPayload(type: SectionType): SectionPayload {
  if (type === "opening") return { communityName: "COMU JOVEM" };
  if (type === "announcements") return { title: "RECADOS" };
  if (type === "game") return { title: "BRINCADEIRA" };
  if (type === "moment") return { title: "TEMPO DE ORAÇÃO" };
  return {};
}

function slideLabel(slide: Slide) {
  switch (slide.kind) {
    case "opening":
      return slide.communityName;
    case "titleChip":
      return slide.text;
    case "lyric":
      return slide.text.slice(0, 48) + (slide.text.length > 48 ? "…" : "");
    case "blank":
      return "Em branco";
  }
}

export function ProgramBuilder({
  programId,
  initialName,
  initialSections,
  songs,
}: {
  programId: string;
  initialName: string;
  initialSections: BuilderSection[];
  songs: BuilderSong[];
}) {
  const [name, setName] = useState(initialName);
  const [lastSavedName, setLastSavedName] = useState(initialName);
  const [sections, setSections] = useState(initialSections);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    initialSections[0]?.id ?? null,
  );
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle",
  );
  const [, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const slides = useMemo(() => {
    return expandProgramToSlides(
      sections.map((section) => ({
        type: section.type,
        payload: section.payload,
        song: section.payload.songId
          ? (() => {
              const song = songs.find((s) => s.id === section.payload.songId);
              return song
                ? { title: song.title, chunks: song.chunks }
                : null;
            })()
          : null,
      })),
    );
  }, [sections, songs]);

  const persist = useCallback(
    (next: BuilderSection[]) => {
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
    const handle = setTimeout(() => persist(sections), 500);
    return () => clearTimeout(handle);
  }, [sections, persist]);

  function addSection(type: SectionType) {
    const next: BuilderSection = {
      id: crypto.randomUUID(),
      type,
      payload: defaultPayload(type),
    };
    setSections((prev) => {
      const selectedIndex = selectedSectionId
        ? prev.findIndex((s) => s.id === selectedSectionId)
        : -1;
      if (selectedIndex < 0) return [...prev, next];
      const copy = [...prev];
      copy.splice(selectedIndex + 1, 0, next);
      return copy;
    });
    setSelectedSectionId(next.id);
  }

  function updatePayload(id: string, payload: SectionPayload) {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, payload } : s)),
    );
  }

  function removeSection(id: string) {
    setSections((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (selectedSectionId === id) {
        setSelectedSectionId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setSections((prev) => {
      const oldIndex = prev.findIndex((s) => s.id === active.id);
      const newIndex = prev.findIndex((s) => s.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  }

  async function onRenameBlur() {
    const trimmed = name.trim();
    if (!trimmed || trimmed === lastSavedName) return;
    try {
      const fd = new FormData();
      fd.set("name", trimmed);
      await renameProgramAction(programId, fd);
      setLastSavedName(trimmed);
      toast.success("Nome atualizado");
    } catch {
      toast.error("Falha ao renomear");
    }
  }

  const sectionTypes = Object.keys(SECTION_TYPE_LABELS) as SectionType[];

  return (
    <div className="flex min-h-svh flex-col bg-background pb-8">
      <header className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-3 px-6 py-5">
        <div className="min-w-0 flex-1">
          <Link
            href="/programas"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "mb-1 h-auto px-0 text-muted-foreground",
            )}
          >
            ← Programas
          </Link>
          <FieldGroup className="gap-1">
            <Field>
              <FieldLabel htmlFor="program-name" className="sr-only">
                Nome do programa
              </FieldLabel>
              <Input
                id="program-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={onRenameBlur}
                className="h-auto border-0 bg-transparent p-0 font-heading text-2xl font-medium tracking-tight shadow-none focus-visible:ring-0"
              />
            </Field>
          </FieldGroup>
          <p className="mt-1 text-xs text-muted-foreground">
            {saveState === "saving"
              ? "Salvando…"
              : saveState === "saved"
                ? "Salvo"
                : null}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button render={<a href={`/api/export/${programId}`} />}>
            <DownloadIcon data-icon="inline-start" />
            Exportar
          </Button>
          <AlertDialog>
            <AlertDialogTrigger
              render={<Button variant="outline" />}
            >
              Excluir
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir programa?</AlertDialogTitle>
                <AlertDialogDescription>
                  Isso remove o programa e todas as seções. Não dá pra desfazer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <form action={deleteProgramAction.bind(null, programId)}>
                  <AlertDialogAction type="submit" variant="destructive">
                    Excluir
                  </AlertDialogAction>
                </form>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4 px-6">
        {sections.length === 0 ? (
          <Empty className="border bg-background">
            <EmptyHeader>
              <EmptyTitle>Monte a ordem do culto</EmptyTitle>
              <EmptyDescription>
                Adicione abertura, música, recados e edite direto nos cartões.
              </EmptyDescription>
            </EmptyHeader>
            <AddSectionMenu sectionTypes={sectionTypes} onAdd={addSection} />
          </Empty>
        ) : (
          <div className="flex min-h-0 flex-1 items-center">
            <DragScrollFade className="w-full">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={onDragEnd}
              >
                <SortableContext
                  items={sections.map((s) => s.id)}
                  strategy={horizontalListSortingStrategy}
                >
                  <div className="flex items-stretch gap-5 px-2">
                    {sections.map((section, index) => (
                      <SortableSectionCard
                        key={section.id}
                        section={section}
                        index={index}
                        total={sections.length}
                        selected={section.id === selectedSectionId}
                        songs={songs}
                        onSelect={() => setSelectedSectionId(section.id)}
                        onChange={(payload) =>
                          updatePayload(section.id, payload)
                        }
                        onRemove={() => removeSection(section.id)}
                      />
                    ))}
                    <div
                      className={cn(
                        CARD_H,
                        "flex w-24 shrink-0 items-center justify-center",
                      )}
                      data-no-pan
                    >
                      <AddSectionMenu
                        sectionTypes={sectionTypes}
                        onAdd={addSection}
                        iconOnly
                      />
                    </div>
                  </div>
                </SortableContext>
              </DndContext>
            </DragScrollFade>
          </div>
        )}
      </main>

      <Collapsible className="mx-auto w-full max-w-6xl shrink-0 px-6 pb-2">
        <Separator className="mb-2" />
        <CollapsibleTrigger
          render={
            <Button variant="ghost" className="w-full justify-between" />
          }
        >
          <span className="text-muted-foreground">
            Preview dos slides ({slides.length})
          </span>
          <ChevronDownIcon className="text-muted-foreground" />
        </CollapsibleTrigger>
        <CollapsibleContent className="overflow-hidden data-closed:animate-out data-closed:fade-out-0">
          <Card size="sm" className="mt-2">
            <CardContent className="flex flex-col gap-2 pt-(--card-spacing)">
              {slides.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum slide.</p>
              ) : (
                slides.slice(0, 12).map((slide, i) => (
                  <p key={`${slide.kind}-${i}`} className="truncate text-sm">
                    <span className="text-muted-foreground">{i + 1}. </span>
                    {slideLabel(slide)}
                  </p>
                ))
              )}
              {slides.length > 12 ? (
                <p className="text-xs text-muted-foreground">
                  +{slides.length - 12} mais…
                </p>
              ) : null}
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function AddSectionMenu({
  sectionTypes,
  onAdd,
  iconOnly = false,
}: {
  sectionTypes: SectionType[];
  onAdd: (type: SectionType) => void;
  iconOnly?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            size={iconOnly ? "icon-lg" : "default"}
            className={iconOnly ? "size-14 rounded-full" : undefined}
            aria-label="Adicionar bloco"
          />
        }
      >
        <PlusIcon data-icon={iconOnly ? undefined : "inline-start"} />
        {iconOnly ? null : "Bloco"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={iconOnly ? "start" : "end"}>
        <DropdownMenuGroup>
          {sectionTypes.map((type) => (
            <DropdownMenuItem key={type} onClick={() => onAdd(type)}>
              {SECTION_TYPE_LABELS[type]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortableSectionCard({
  section,
  index,
  total,
  selected,
  songs,
  onSelect,
  onChange,
  onRemove,
}: {
  section: BuilderSection;
  index: number;
  total: number;
  selected: boolean;
  songs: BuilderSong[];
  onSelect: () => void;
  onChange: (payload: SectionPayload) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });

  return (
    <Card
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        CARD_W,
        CARD_H,
        "relative shrink-0 ring-2 ring-transparent transition-[box-shadow,opacity]",
        selected && "shadow-lg ring-ring",
        !selected && "opacity-90 hover:opacity-100",
        isDragging && "opacity-70",
      )}
      onFocusCapture={onSelect}
      onPointerDown={onSelect}
    >
      <div className="absolute top-3 right-3 z-10 flex items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="cursor-grab active:cursor-grabbing"
          data-no-pan
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
        >
          <Trash2Icon />
        </Button>
      </div>
      <CardHeader className="flex h-full flex-col gap-3 pr-16">
        <Badge variant="secondary" className="w-fit">
          {index + 1} · {SECTION_TYPE_LABELS[section.type]}
        </Badge>
        <InlineSectionFields
          section={section}
          songs={songs}
          onChange={onChange}
        />
        <p className="text-xs text-muted-foreground">
          Bloco {index + 1} de {total}
        </p>
      </CardHeader>
    </Card>
  );
}

function InlineSectionFields({
  section,
  songs,
  onChange,
}: {
  section: BuilderSection;
  songs: BuilderSong[];
  onChange: (payload: SectionPayload) => void;
}) {
  if (section.type === "opening") {
    return (
      <FieldGroup className="min-h-0 flex-1 gap-2" data-no-pan>
        <Field className="gap-0">
          <FieldLabel htmlFor={`${section.id}-community`} className="sr-only">
            Comunidade
          </FieldLabel>
          <Input
            id={`${section.id}-community`}
            data-no-pan
            value={section.payload.communityName ?? ""}
            placeholder="COMU JOVEM"
            className={cn(titleFieldClass, "flex-1")}
            onChange={(e) =>
              onChange({ ...section.payload, communityName: e.target.value })
            }
          />
        </Field>
        <Field className="gap-0">
          <FieldLabel htmlFor={`${section.id}-subtitle`} className="sr-only">
            Subtítulo
          </FieldLabel>
          <Input
            id={`${section.id}-subtitle`}
            data-no-pan
            value={section.payload.subtitle ?? ""}
            placeholder="Subtítulo (opcional)"
            className="h-auto border-0 bg-transparent p-0 text-sm text-muted-foreground shadow-none focus-visible:ring-0"
            onChange={(e) =>
              onChange({ ...section.payload, subtitle: e.target.value })
            }
          />
        </Field>
      </FieldGroup>
    );
  }

  if (section.type === "song") {
    return (
      <div className="flex min-h-0 flex-1 flex-col justify-center" data-no-pan>
        <Field className="gap-0">
          <FieldLabel className="sr-only">Música</FieldLabel>
          <Select
            value={section.payload.songId ?? null}
            onValueChange={(value) =>
              onChange({
                ...section.payload,
                songId: value || undefined,
              })
            }
          >
            <SelectTrigger
              data-no-pan
              className={cn(
                titleFieldClass,
                "items-start justify-between gap-2 whitespace-normal rounded-none border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0 data-[size=default]:h-auto",
              )}
            >
              <SelectValue placeholder="Escolher música…">
                {(value: string | null) =>
                  songs.find((s) => s.id === value)?.title ?? "Escolher música…"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-72 w-72" alignItemWithTrigger={false}>
              <SelectGroup>
                {songs.map((song) => (
                  <SelectItem key={song.id} value={song.id}>
                    {song.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>
    );
  }

  const placeholder =
    section.type === "announcements"
      ? "RECADOS"
      : section.type === "game"
        ? "BRINCADEIRA"
        : "TEMPO DE ORAÇÃO";

  return (
    <Field className="min-h-0 flex-1 gap-0" data-no-pan>
      <FieldLabel htmlFor={`${section.id}-title`} className="sr-only">
        Título
      </FieldLabel>
      <Input
        id={`${section.id}-title`}
        data-no-pan
        value={section.payload.title ?? ""}
        placeholder={placeholder}
        className={cn(titleFieldClass, "flex-1")}
        onChange={(e) =>
          onChange({ ...section.payload, title: e.target.value })
        }
      />
    </Field>
  );
}
