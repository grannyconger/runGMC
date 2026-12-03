---
version: 1
slug: "app-index-html"
primary_target: "app/index.html"
related_targets: []
---

# Surface: Records (all-time lists)

**Mode:** Operate. **Audience:** the coach first (confirming new marks, settling Starlight questions), then athletes and parents (finding their name on the list).
**Job:** see the school's all-time XC lists by gender and event, and spot which 2026 marks would place and where. The coach confirms ("engraves") them, while viewers see only engraved marks.
**Constraints:** this surface first, with Season, Athletes and Meets built later in the same shell. Runs inside a Google Apps Script web app, as plain HTML/CSS/JS. It must work on a phone at a meet and on a laptop afterward.
**Unresolved:** how the coach is identified (Google account, separate deployment or PIN), and what the Sheet schema looks like once Apps Script is wired up.

## Direction contract

THESIS: The all-time list is GMC's perpetual plaque. Every mark is an engraved plate on a navy board, and a new mark waits as a dashed blank plate at its would-be rank until the coach engraves it. This replaces the category default, the zebra results table with a "new" badge.

OWN-WORLD: The navy `#1C3664` plaque board fills the list region. Plates are flat sublimated aluminum, with silver `#E9EEF2` for past athletes and light blue `#BFDFEF` stock for current runners. The record holder's plate is reversed to gold `#F1A42B`, the only plate per board that is. The filter band is light blue, the top bar navy, and royal `#2755A2` is the action color. Plates use engraved Oswald caps; meet and date copy is Helvetica. Times are tabular, and there is one type size inside the plate stack. No bevels, gradients, faux metal or colored side-bars.

STORY: The coach opens Records, sees six 2026 marks waiting at their would-be ranks, settles whether Starlight counts, and engraves them. Athletes and parents find their name and its rank on an honest list.

FIRST VIEWPORT: A 64px navy top bar holds the seal, the wordmark, tabs (Season, Athletes, Meets, Records) and the view switch. Under it, the light-blue filter band holds Boys/Girls, the event, era, search and the Starlight toggle. Left: the plaque board (header, then the plate stack, with blank plates in place). Right, 360px: "Waiting to engrave", with an Engrave action per mark and an "Engrave all" button, then the era rail (marks per season, current runners in royal, click to filter).

FORM: Perpetual trophy plaque, #4 of 7 on the ordered list, seed:28ca0d58c59801cd. Signature interaction: Engrave. The plates below slide down one slot (transform), and the new plate's letters sweep in left to right with a clip-path cut, 700ms with exponential ease-out. Reduced motion swaps it instantly. Raises: one type size in the stack (from the timetable), stamped states that never silently change (from the ticket wallet), and the list's whole extent shown on a rail (from the acetate tab board).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
