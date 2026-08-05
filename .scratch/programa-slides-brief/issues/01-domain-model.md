Type: grilling
Status: resolved
Blocked by:

## Question

What is the ubiquitous language for this product — the canonical terms and relationships for Programa, Seção (and each section type), Música / música na biblioteca, slide chunk, and related ideas — precise enough to write into `CONTEXT.md` and to drive the rest of the brief without fuzzy synonyms?

## Answer

Canonical domain language is English (for code/data); PT-BR is user-facing copy only (`_UI_` labels in the glossary).

Core model: a **Program** is an ordered list of **Sections**; each has a **Section type**. The **Song library** holds reusable **Songs** (title + ordered **Lyric chunks**). A **Song section** references a Song and expands on **Export** to a title **Slide** plus one Slide per Lyric chunk. **Announcements** and **Game** sections are title (+ optional label) plus **Blank slides**. **Opening** is community name + optional subtitle; **Moment** is a named marker Slide. Section-type UI names (Abertura, Música, …) are defaults, not frozen.

Full glossary: [`CONTEXT.md`](../../../CONTEXT.md)
