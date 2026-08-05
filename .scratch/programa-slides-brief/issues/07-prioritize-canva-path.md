Type: grilling
Status: resolved
Blocked by: 02

## Question

Given the Canva interop research, what Canva convenience path should the product brief prioritize for v1 (e.g. documented PDF→Canva workflow vs a specific import/API feature), and what explicitly waits for a later round?

## Answer

**v1:** PDF Export is primary. Canva convenience = **documented manual workflow** (desktop Canva → upload PDF → edit/share/store), with a short UI/docs hint. Fits blank Recados fill-in without OAuth.

**Not in v1:** “Open in Canva” button, Connect OAuth, Design Import API, PPTX export.

**Later (optional):** Connect Design Import for one-click handoff.

**Defer / out:** Autofill, Apps SDK / Data Connectors; PPTX only if editable lyric text in Canva becomes a real need.

Research basis: [`research/02-canva-interop-options.md`](../research/02-canva-interop-options.md)
