export type SectionType =
  | "opening"
  | "song"
  | "announcements"
  | "game"
  | "moment";

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  opening: "Abertura",
  song: "Música",
  announcements: "Recados",
  game: "Brincadeira",
  moment: "Momento",
};

export type SlideKind = "opening" | "titleChip" | "lyric" | "blank";

export type Slide =
  | { kind: "opening"; communityName: string; subtitle?: string }
  | { kind: "titleChip"; text: string }
  | { kind: "lyric"; text: string }
  | { kind: "blank" };

export type ExpandableSection = {
  type: SectionType;
  payload: {
    communityName?: string;
    subtitle?: string;
    songId?: string;
    title?: string;
    label?: string;
  };
  song?: { title: string; chunks: string[] } | null;
};

export function expandProgramToSlides(sections: ExpandableSection[]): Slide[] {
  const slides: Slide[] = [];

  for (const section of sections) {
    switch (section.type) {
      case "opening": {
        slides.push({
          kind: "opening",
          communityName: section.payload.communityName?.trim() || "COMU JOVEM",
          subtitle: section.payload.subtitle?.trim() || undefined,
        });
        break;
      }
      case "song": {
        const song = section.song;
        if (!song) break;
        slides.push({ kind: "titleChip", text: song.title });
        for (const chunk of song.chunks) {
          slides.push({ kind: "lyric", text: chunk });
        }
        break;
      }
      case "announcements": {
        slides.push({
          kind: "titleChip",
          text: section.payload.title?.trim() || "RECADOS",
        });
        slides.push({ kind: "blank" });
        break;
      }
      case "game": {
        slides.push({
          kind: "titleChip",
          text: section.payload.title?.trim() || "BRINCADEIRA",
        });
        const label = section.payload.label?.trim();
        if (label) {
          slides.push({ kind: "titleChip", text: label });
        }
        slides.push({ kind: "blank" });
        break;
      }
      case "moment": {
        slides.push({
          kind: "titleChip",
          text: section.payload.title?.trim() || "MOMENTO",
        });
        break;
      }
    }
  }

  return slides;
}
