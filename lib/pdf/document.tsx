import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { Slide } from "@/lib/domain/slides";
import { COMU } from "./theme";

const styles = StyleSheet.create({
  page: {
    width: COMU.pageWidth,
    height: COMU.pageHeight,
    backgroundColor: COMU.orange,
    position: "relative",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 64,
    paddingVertical: 48,
  },
  chip: {
    backgroundColor: COMU.purple,
    borderRadius: 16,
    paddingHorizontal: 36,
    paddingVertical: 18,
    maxWidth: 820,
  },
  chipText: {
    color: COMU.white,
    fontSize: 36,
    fontWeight: 700,
    textAlign: "center",
    textTransform: "uppercase",
  },
  openingTitle: {
    color: COMU.white,
    fontSize: 48,
    fontWeight: 700,
    textAlign: "center",
    backgroundColor: COMU.purple,
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 16,
  },
  openingSubtitle: {
    color: COMU.white,
    fontSize: 22,
    marginTop: 24,
    textAlign: "center",
  },
  lyric: {
    color: COMU.white,
    fontSize: 28,
    lineHeight: 1.45,
    textAlign: "center",
  },
  mark: {
    position: "absolute",
    right: 28,
    bottom: 22,
    color: COMU.white,
    fontSize: 11,
    opacity: 0.9,
  },
});

function ComuMark() {
  return <Text style={styles.mark}>COMU JOVEM</Text>;
}

function SlidePage({ slide }: { slide: Slide }) {
  if (slide.kind === "blank") {
    return <Page size={{ width: COMU.pageWidth, height: COMU.pageHeight }} style={styles.page} />;
  }

  if (slide.kind === "opening") {
    return (
      <Page size={{ width: COMU.pageWidth, height: COMU.pageHeight }} style={styles.page}>
        <View style={styles.center}>
          <Text style={styles.openingTitle}>{slide.communityName}</Text>
          {slide.subtitle ? (
            <Text style={styles.openingSubtitle}>{slide.subtitle}</Text>
          ) : null}
        </View>
        <ComuMark />
      </Page>
    );
  }

  if (slide.kind === "titleChip") {
    return (
      <Page size={{ width: COMU.pageWidth, height: COMU.pageHeight }} style={styles.page}>
        <View style={styles.center}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{slide.text}</Text>
          </View>
        </View>
        <ComuMark />
      </Page>
    );
  }

  return (
    <Page size={{ width: COMU.pageWidth, height: COMU.pageHeight }} style={styles.page}>
      <View style={styles.center}>
        <Text style={styles.lyric}>{slide.text}</Text>
      </View>
      <ComuMark />
    </Page>
  );
}

export function ProgramPdfDocument({
  slides,
}: {
  slides: Slide[];
}) {
  return (
    <Document>
      {slides.map((slide, index) => (
        <SlidePage key={index} slide={slide} />
      ))}
    </Document>
  );
}
