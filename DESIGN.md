---
name: GMC Cross Country
description: The school's all-time lists as a perpetual plaque, with engraved plates on a navy board.
colors:
  navy: "#1C3664"
  navy-hi: "#243F70"
  royal: "#2755A2"
  sky: "#79B6E0"
  light: "#BFDFEF"
  light-soft: "#DCEDF6"
  band-edge: "#9CC6DE"
  plate: "#E9EEF2"
  plate-hover: "#F5F8FA"
  light-hover: "#CFE7F3"
  gold: "#F1A42B"
  gold-hover: "#F4B14A"
  fast-ink: "#7A3F0C"
  gain-green: "#1F6B3A"
  loss-red: "#B8261C"
  ink-2: "#3A4855"
  gray: "#56616A"
  ground: "#EEF3F6"
  line: "#C9D6E0"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.07em"
  headline:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  plate:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.05em"
    fontFeature: "tnum"
  plate-copy:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "0"
  nav:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.09em"
  control:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.1em"
  column-head:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.12em"
  stamp:
    fontFamily: "Oswald, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "10px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.14em"
  body:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  body-sm:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  field-label:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  tag: "2px"
  plate: "3px"
  button-sm: "5px"
  inset: "6px"
  button: "7px"
  control: "8px"
  board: "10px"
  pill: "20px"
spacing:
  plate-gap: "6px"
  cell-gap: "12px"
  plate-inset: "16px"
  board-pad: "22px"
  column-gap: "28px"
  gutter: "32px"
  gutter-phone: "16px"
components:
  board:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.board}"
    padding: "22px 22px 16px"
  plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.navy}"
    typography: "{typography.plate}"
    rounded: "{rounded.plate}"
    padding: "0 16px"
    height: "46px"
  plate-hover:
    backgroundColor: "{colors.plate-hover}"
  plate-current:
    backgroundColor: "{colors.light}"
    textColor: "{colors.navy}"
  plate-current-hover:
    backgroundColor: "{colors.light-hover}"
  plate-record:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.navy}"
  plate-record-hover:
    backgroundColor: "{colors.gold-hover}"
  plate-blank:
    textColor: "{colors.white}"
    typography: "{typography.plate}"
    rounded: "{rounded.plate}"
    padding: "0 10px 0 14px"
    height: "52px"
  plate-stamp:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.navy}"
    typography: "{typography.stamp}"
    rounded: "{rounded.tag}"
    padding: "3px 6px"
  plate-detail:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    padding: "14px 16px 16px"
  tag-current:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.tag}"
    padding: "4px 6px"
  button-engrave:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.navy}"
    rounded: "{rounded.button-sm}"
    padding: "8px 10px"
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    typography: "{typography.control}"
    rounded: "{rounded.button}"
    padding: "12px 16px"
  button-primary-hover:
    backgroundColor: "{colors.royal}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.navy}"
    rounded: "{rounded.button}"
    padding: "12px 16px"
  button-ghost-hover:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
  button-outline-sm:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.button-sm}"
    padding: "6px 10px"
  rank-badge:
    backgroundColor: "{colors.royal}"
    textColor: "{colors.white}"
    rounded: "4px"
    padding: "6px 9px"
  segmented:
    backgroundColor: "{colors.white}"
    textColor: "{colors.royal}"
    rounded: "{rounded.control}"
    padding: "3px"
  segmented-active:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.inset}"
  field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.control}"
    padding: "5px 10px 6px"
  filter-band:
    backgroundColor: "{colors.light}"
    padding: "12px 32px"
  top-bar:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    height: "64px"
  nav-tab:
    textColor: "{colors.light}"
    typography: "{typography.nav}"
    padding: "0 18px"
  nav-tab-active:
    textColor: "{colors.white}"
  panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.board}"
    padding: "18px 20px 20px"
  toast:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "12px 14px 12px 18px"
---

# Design System: GMC Cross Country

## Overview

**Creative North Star: "The Perpetual Plaque"**

The app is the trophy plaque in the school lobby. Every mark is a flat, sublimated aluminum plate on a navy board. Engraved Oswald capitals carry the athlete, and plain Helvetica carries the meet and date. A new mark does not slip into a table with a "new" badge. It waits as a dashed blank plate at its would-be rank until the coach engraves it, and the engraving is the one moment the system animates.

The world is dense, flat and literal. Rank is read from position, weight, case and plate stock, not from type size or decoration. Color comes straight from the GMC branding board: navy for the board and chrome, light blue for the filter band and current runners, royal for actions, and one gold plate for the record holder. Everything sits on a cool, pale ground, so the navy board reads as the object on the wall.

Records is the first surface. Season, Athletes and Meets are built later in the same shell, and they inherit this system: the navy top bar with tabs, the light-blue filter band, white side panels, and the plate as the unit for any ranked row.

**Key Characteristics:**
- Navy plaque board holding flat plates with a 6px gap and a 3px corner.
- Plate stock encodes status: silver for past runners, light blue for current runners, gold for the single record plate, and a dashed outline for an unconfirmed mark.
- Oswald engraved caps with tabular figures inside plates, and Helvetica for annotation copy.
- One type size (15px) across the plate stack.
- Stamped state labels that say exactly what is unconfirmed.
- One signature motion: the engrave cut, plus a slide of the plates below.

## Colors

The palette is GMC's official blues with a single gold highlight, sampled from the branding board swatches, not from its misprinted hex codes.

### Primary
- **Plaque Navy** (navy): the board, the top bar, the phone tab bar, the primary button, the active segment, the current tag and the toast. Also serves as body text color, since ink and navy are the same value.
- **Lobby Light Blue** (light): the filter band, the plate stock for current runners, the past-runner bars on the era rail, and the off-board label color for secondary text on navy.

### Secondary
- **Action Royal** (royal): links, the checked switch, the "#N" rank badge in the queue, the "moving to #N" annotation, the current-team bars on the rail, primary-button hover and the global focus ring on light surfaces.
- **Signal Sky** (sky): the dashed outline of a blank plate, its stamp tab, the column headers on the board, and the hover state of rail bars.
- **Navy Lift** (navy-hi): hover fill for tabs and the role switch track inside the top bar.

### Tertiary
- **Record Gold** (gold): the record holder's plate, the Engrave button, the "waiting" hatch on the rail, the selected-year ring, text selection, the focus ring on navy surfaces, and the active-tab rule. On the navy board it also colors the annotations on blank plates.

### Neutral
- **Silver Plate** (plate): plate stock for past runners, and hairline row dividers inside panels and the detail drawer.
- **Cool Ground** (ground): the page background, and the inset for the coach's private note.
- **Panel Line** (line): the 1px border on white side panels.
- **Band Edge** (band-edge): the 1px border on fields and the segmented control inside the filter band.
- **Slate** (ink-2): secondary plate text (rank, class year, meet and date), and helper copy.
- **Cool Gray** (gray): panel descriptions, field labels, detail headings and the rail axis.
- **Fast-Course Umber** (fast-ink): the "fast course" annotation on silver and light-blue plates. It is the only warm text on light stock.
- **Gain Green / Loss Red** (gain-green, loss-red): year-over-year deltas in the detail drawer and the "all done" check. Both are darkened from brand green and red for text contrast.

### Named Rules
**The One Gold Plate Rule.** Only the record holder's plate is gold, one per board. Gold elsewhere is for things the coach acts on (Engrave, the waiting hatch, selection), never for a second "highlight" row.

**The Plate Stock Rule.** Status is the plate's stock, not a badge, stripe or icon: silver is a past runner, light blue a current runner, gold the record, and a dashed sky outline an unconfirmed mark. The small "Current" tag only reinforces the stock.

## Typography

**Display Font:** Oswald, self-hosted variable 200–700 (with Helvetica Neue, Helvetica, Arial)
**Body Font:** Helvetica Neue (with Helvetica, Arial)

**Character:** Oswald is the engraver: condensed caps with wide tracking for anything that would be cut into metal or stamped. Helvetica is the clerk, used for meets, dates, descriptions and form values. Both are brand typefaces.

### Hierarchy
- **Display** (Oswald 600, 28px, 1.1, 0.07em, uppercase; 22px on phones): the board title, such as "Girls 5K · All-time".
- **Headline** (Oswald 600, 17px, 1.2, 0.08em, uppercase): side-panel titles.
- **Plate** (Oswald 500, 15px, 1.2, 0.05em, uppercase, tabular figures): rank, time, name and class inside a plate. Time is 700, name 600, rank 500 and class year 400.
- **Plate Copy** (Helvetica 400, 15px, 1.25, sentence case): meet and date cells inside a plate.
- **Nav** (Oswald 500, 15px, 0.09em, uppercase; 13px in the phone tab bar): top-bar tabs.
- **Control** (Oswald 500–600, 12–14px, 0.08–0.1em, uppercase): buttons, segments, the role switch and the toast's Undo.
- **Column Head** (Oswald 500, 12px, 0.12em, uppercase, sky): column labels above the plate stack.
- **Stamp** (Oswald 600, 10–11px, 0.12–0.14em, uppercase): the blank plate's stamp tab and the "Current" tag. 10px is the floor.
- **Body** (Helvetica 400, 15px, 1.4): default copy. Placeholder and long-form copy runs at 16px/1.55 with a 60ch measure.
- **Body Small** (Helvetica 400, 12–13px): panel descriptions, board notes, the rail axis and legend.
- **Field Label** (Helvetica 700, 11px, 0.06em, uppercase, gray): the label above each band field.

### Named Rules
**The One Size Stack Rule.** Every text cell in the plate stack is 15px. Rank is carried by weight, case and the single gold record plate, never by enlarging a row or a column. Tags and stamps are attachments to the plate, not plate text.

**The Engraved / Printed Rule.** If it would be cut into the plate (rank, time, name, class), it is Oswald caps. If it is context (meet, date, annotation), it is Helvetica in sentence case.

## Layout

On desktop, a sticky 64px navy top bar sits above a full-width light-blue filter band. Below them, the records grid is capped at 1560px and centered, with 32px page gutters: the board in a fluid column, then a 320px side column (28px gap) of panels that stays sticky 88px from the top.

Inside the board, the column header and every plate share one grid template, so cells align down the whole stack: rank 40px, time 86px, name (min 200px), class 40px, meet (min 250px), date 96px, status 96px. There is a 12px gap between cells and 6px between plates. A blank plate adds 8px above itself to make room for its stamp tab.

At 1180px and below, the side panels move above the board as a two-column grid, and the status column (and the blank plate's date column) drops so the Engrave button keeps its place.

At 760px and below (phones), the gutter becomes 16px and the top bar 56px. The tabs leave the top bar for a fixed 60px navy bottom bar, with the active tab marked by a 4px gold rule on its top edge. The column header hides, and each plate becomes two lines: rank, time, name and class on the first, and the meet line below. A blank plate adds a third line for its Engrave button. The band's event and era fields scroll horizontally in one row, and search spans the full width.

**The Meet Cell Rule.** Annotations after a meet name ("· fast course", "· moving to #N", "· from #N") never truncate. The meet name truncates first, with an ellipsis.

## Elevation & Depth

The system is flat. Depth comes from stock and tone: plates sit on the navy board, the board and white panels sit on the cool ground, and the band is a tinted strip. Plates have no bevels, sheen or shading.

### Shadow Vocabulary
- **Toast lift** (`box-shadow: 0 8px 24px rgba(16, 32, 60, .28)`): the toast only, since it floats over content.
- **Gold ring** (`box-shadow: 0 0 0 2px #F1A42B` for the selected rail year; `0 0 0 3px` in the settle keyframe): marks a selected year, or a plate that was just engraved.
- **Field focus halo** (`box-shadow: 0 0 0 2px #DCEDF6` with a royal border): band fields gaining focus.
- **Switch knob** (`box-shadow: 0 1px 2px rgba(0,0,0,.25)`): the toggle knob only.

### Named Rules
**The Flat Plate Rule.** Plates and boards never cast shadows. A ring is a state (selected, just cut), not elevation.

## Shapes

Shapes are crisp, with small radii. Plates have a 3px corner, and the detail drawer squares the plate's bottom corners and continues it with a 3px bottom radius. Tags and stamps have a 2px corner. Buttons and controls step up through 5px (Engrave, small outline), 7px (full-width button) and 8px (fields, segments, role switch, toast). Boards and panels have 10px corners. The only pill is the year chip (20px). The dashed 2px outline is reserved for the blank plate. The diagonal gold hatch (3px stripes) is reserved for "waiting" in data graphics.

## Components

### Plates (signature)
The unit of the system: one row on the plaque.
- **Shape:** a flat grid row, at least 46px tall, with 16px side insets and a 3px corner, using the board's shared column template.
- **Stock:** silver for past runners, light blue for current runners, and gold for the record (all of its secondary cells turn navy).
- **Cells:** rank (slate), time (700), name (600, truncates with an ellipsis, full name in its title), class as 'YY (400, slate), meet (Helvetica, follows the Meet Cell Rule), date (Helvetica) and a right-aligned status slot.
- **Hover:** the stock lightens one step (plate-hover, light-hover, gold-hover) over 150ms.
- **Open:** the plate is a button with aria-expanded. When open, a white detail drawer attaches below with a two-column grid (one column on phones), Oswald 13px gray headings, a tabular season table with green and red deltas, Runner of the Week tags, and the coach-only private note on the ground inset with a lock icon.

### Blank Plate (unconfirmed mark)
- **Shape:** the plate grid with no fill, a 2px dashed sky outline, a 3px corner and a 52px minimum height.
- **Content:** white text on navy. The rank cell holds "–" (hidden from assistive tech), the meet annotations are gold, and the class year is light blue.
- **Stamp tab:** sits on the top edge 12px from the left, sky on navy text, and reads exactly "Unconfirmed · #N if engraved".
- **Action:** a gold Engrave button with the cut icon, in the status slot.
- Blank plates are interleaved at their would-be rank, and they appear only in the coach view.

### Engrave Motion
When a mark is engraved, the plates below slide to their new slots with a FLIP transform (600ms, cubic-bezier(0.16, 1, 0.3, 1)). The new plate's cells sweep in left to right with a clip-path cut (750ms each, staggered 60ms per cell). The plate then settles from white with a 3px gold ring over 900ms. A single engrave scrolls the plate to center. Under prefers-reduced-motion, both the slide and the cut are removed, and the plate simply appears. A toast confirms the engraving with an Undo button for 7 seconds.

### Buttons
- **Engrave (gold):** gold with navy Oswald 600 13px caps, a 5px corner, 8px 10px padding and the cut icon. It is used only to engrave.
- **Primary:** full-width navy with white Oswald 500 14px caps at 0.1em tracking, a 7px corner and 12px 16px padding. Hover turns it royal.
- **Ghost:** transparent with a 1px navy border, filled navy on hover. Used for recovery actions such as "Show the whole list".
- **Small outline:** white with a 1px navy border, Oswald 600 12px caps and a 5px corner, filled navy on hover. Used for per-row actions in panels.
- **Link action:** royal 14px 600, underlined with a 3px offset (for example, "Show all 23").

### Chips and Tags
- **Current tag:** navy with white Oswald 600 11px caps and a 2px corner. It also carries Runner of the Week awards.
- **Rank badge:** royal with white Oswald 600 13px text and a 4px corner, showing "#N" beside queue rows.
- **Year chip:** a navy pill with white caps and an x icon, which clears the selected year.

### Inputs / Fields
- **Style:** a white box with a 1px band-edge border and an 8px corner. It stacks an 11px uppercase gray label over a borderless 14px select or input.
- **Focus:** a royal border with a 2px light-soft halo.
- **Segmented control:** a white track with a 3px inset. Segments are royal Oswald caps with a light-soft hover. The pressed segment is navy with white text.
- **Switch:** 44×26, royal when on, with a white knob that eases 18px over 250ms.

### Navigation
- **Top bar:** navy and 64px tall, holding the 40px seal, the "GMC Cross Country" wordmark (light, with a white bold second half), the tabs, and the right-aligned "Viewing as" Coach/Team switch.
- **Tabs:** Oswald 500 15px caps in light blue, filling the bar's height. Hover gives white text on navy-hi. The active tab has white text and a 4px gold bottom rule.
- **Phone:** the tabs move to a fixed bottom bar with the gold rule on top, and the "GMC" part of the wordmark and the "Viewing as" label hide.

### Side Panels
White with a 1px line border, a 10px corner and 18px 20px 20px padding. Each has a headline title, a 13px gray description, and lists separated by silver hairlines. The era rail is the panel's data graphic: one bar per season, stacked bottom-up as light blue (past), royal (current) and the gold hatch (waiting), with a gold ring on the selected year.

### Toast
Navy and centered 24px above the bottom edge, with an 8px corner, the toast lift shadow, and a light-blue Undo button. Its live region is polite.

## Do's and Don'ts

### Do:
- **Do** render any ranked list on a future surface (Season, Athletes, Meets) as plates on a navy board, using one shared column template for the header and every plate.
- **Do** keep every text cell in the plate stack at 15px, and carry rank with weight, case, position and the gold record plate.
- **Do** put current runners on light-blue stock and past runners on silver.
- **Do** show any unconfirmed value as a dashed sky blank plate, with a stamp stating its condition ("Unconfirmed · #N if engraved") and "–" in place of a rank.
- **Do** keep meet annotations whole and truncate the meet name first.
- **Do** use the gold focus ring on navy surfaces and the royal ring elsewhere (3px, 2px offset).
- **Do** remove the slide and the cut under reduced motion, and keep the Undo toast.
- **Do** move primary navigation to the bottom bar at 760px and below.

### Don't:
- **Don't** make more than one plate gold on a board, or use gold to highlight a row for any other reason.
- **Don't** add bevels, sheen, shading gradients, faux brushed metal or colored side-bars to plates. The diagonal gold hatch for "waiting" is a pattern, not shading, and stays.
- **Don't** enlarge the record or top rows to signal rank.
- **Don't** mark status with a "new" badge on a zebra table row. Status is the plate's stock or a blank plate.
- **Don't** give plates or boards drop shadows. The only floating shadow belongs to the toast.
- **Don't** use the dashed outline for anything except an unconfirmed mark.
- **Don't** invent marks beyond the GMC seal, or take hex values from the branding board's printed codes where they disagree with the sampled swatches.
