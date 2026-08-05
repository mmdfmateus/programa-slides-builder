Type: grilling
Status: resolved
Blocked by: 01

## Question

What operator flows must the brief specify for managing the song library (add / edit chunks / delete) and assembling a Programa (add / reorder / configure sections, blank-slide counts, save / duplicate / export) — decisions only, not implementation?

## Answer

**App areas:** Biblioteca + Programas (open Program = editor).

**Biblioteca:** create / edit / delete Songs; lyric chunks as an ordered list of text boxes (add/remove/reorder/edit). No audio/key/artist fields in v1.

**Program editor:** assemble only — add / drag-reorder / remove section blocks; pickers for type-specific fields (e.g. pick Song from library; short Opening/Moment fields). No lyric editing, rich text, or slide WYSIWYG in the Program editor.

**Recados / Brincadeira:** title chip + **exactly 1 blank** slide — no blank-count control in v1.

**Program lifecycle (minimal):** autosave; create / open / delete / rename; Export PDF from open Program. **Duplicate** is nice-to-have, not a v1 must. No version history.
