# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated: **Google Apps Script web app (HtmlService) backed by a Google Sheet**, with a plain HTML/CSS/JS front end and no framework or build step.
Why: the user's top priority is that the coach can maintain the app with no developer or AI agent. Apps Script needs no hosting, deploys or bills, and stays up as long as the Sheet exists. The Sheet remains a human-editable record, and sharing works through Google accounts. Front-end code must stay dependency-light, so nothing breaks between seasons.

## Users

1. **Head coach (primary).** Greer Middle College Charter (GMC) cross country, boys and girls, about 60 athletes in grades 6–12 (grad years 2027–2032). Uses it on a **phone at meets** (quick lookups, entering results) and on a **laptop afterward** (reviewing progress, cleanup, records). Both contexts are first-class.
2. **Athletes (secondary).** Check their own times, PRs and progress, and see where they stand on the team and all-time lists.
3. **Parents (tertiary).** Follow their runner's season and the team's results.

## Product Purpose

Replace the coach's season spreadsheet (one tab per gender, one column per meet, with 2026 vs 2025 same-meet columns side by side) with a tool that makes **season progress tracking** effortless. For each athlete, it shows where they started, their best so far, their trend, and how they compare with themselves at the same meet last year. PRs, team ranks and all-time list positions are calculated, never typed in.

Success means the coach stops maintaining formulas and colors, enters a meet's results in minutes, and can always answer "who's improving, who's stalled, who just PR'd, and is that a school-record-list mark?"

## Positioning

It is built around how this coach actually works: year-over-year same-meet comparisons, Runner of the Week, split-squad schedules, a known fast course (Starlight) they want to be able to discount, middle schoolers running 3K alongside high schoolers running 5K, and the school's own all-time list going back to 2010. MileSplit and Athletic.net show results but don't track this team's season the way the coach does.

## Operating Context

- **Season:** about 13 meets from late August to State in November (2026: WNC Carnival 8/29, Eye Opener 9/5, Yellow Jacket 9/12, SCA 9/18, Low Country 9/25, Alexander BSN 10/2, Woodmont 10/3, Coaches Classic 10/10, Starlight 10/17, Regions @ Landrum 10/24, Greenville County 10/31, State Qualifiers, State Championships).
- **The team often splits across meets**, so a missing result means "didn't attend", never missing data.
- **Statuses:** DNR (did not run), DNF (did not finish).
- **Awards:** ROW = Runner of the Week (usually one or two athletes per meet). SPR = season PR, CPR = course PR.
- **Results come from MileSplit.** Importing MileSplit results is the next feature after the initial build.
- **The coach also writes private notes** about athletes.

## Capabilities and Constraints

- **Data model:** one row per result (athlete × meet × event, with time or status). Athletes have name, gender and grad year. Meets have name, date and course, plus an optional "fast course" flag.
- **Events are first-class.** 3K and 5K are separate events. XC comes first, but the model must accept track events (800, 1600, 3200 and others) later without restructuring.
- **Calculated, not stored:** lifetime PR per event, season PR, starting PR (best before the season), team rank, improvement vs the same meet last year, and the would-be all-time list rank.
- **Starlight / fast courses** count by default, with a toggle that excludes them from PRs and ranks.
- **All-time lists:** a 5K list per gender, imported from MileSplit (boys 265 marks, girls 188, 2010–2026). When a new mark would place on the list, show its rank, and let the coach confirm it before the list updates.
- **Past results:** 2025 results carry over to power the year-over-year comparison.
- **Missing results:** State Championships results were never entered, so the app must make it easy to add results to any past meet.
- **Owner:** the Google Sheet and Apps Script project are owned for now by bweaver@greermiddlecollege.org (school Google Workspace account). Coach identification and team-link sharing scope are still undecided.
- **Visibility:** athletes and parents see team-wide times, PRs, ranks and records. **Coach notes are private.** How the coach is identified (Google account check, a separate coach deployment, or a PIN) is still undecided.
- **Coach-maintainable:** every routine task (add athlete, add meet, enter results, fix a typo, start a new season) must be possible without editing code.

## Brand Commitments

Binding, from the official GMC branding board (`brand/GMC_Branding_Board.pdf`):
- **Mark:** the GMC torch-flame seal, reading "Greer Middle College Charter High · Est 2007". Vector crops are at `brand/gmc-seal-color.svg` (full color) and `brand/gmc-seal-dark.svg` (one color).
- **Primary colors:** light blue PMS 290C (sampled `#BFDFEF`) and blue PMS 287C (sampled `#2C6CAE`).
- **Secondary colors:** sky 284C `#79B6E0`, royal 287C `#00599C` (sampled `#2755A2`), navy 290C `#1C3664`, and grays 421C `#A7A9AC`, Cool Gray 11C `#7F8A92` and Cool Gray 9C `#636D74`.
- **Highlight colors:** magenta 675C `#B34783`, gold 2013C `#F1A42B`, cyan 3005C `#008CCD`, green 7496C `#869742`, rust 1525C `#BC682F`, red 3516C `#DB3826`.
- **Type:** Oswald (sans headlines), Helvetica (sans headlines and copy), and Georgia, Times New Roman and Baskerville (serif headlines and copy).
- The board's printed hex codes are partly wrong (e.g. 290C is labeled `#231F20`). Where a code is wrong, use the sampled swatch color.

## Evidence on Hand

- `2026 Cross Country Stats - Copy for Weaver.xlsx`: the 2026 season, with Boys (29 athletes, 177 results) and Girls (33, 184), plus 2025 same-meet times, notes and the ROW log (Sheet1).
- `Copy of GMC lists - XC.xlsx`: the boys and girls all-time 5K lists from MileSplit.
- **Known data problems to clean on import:**
  - 3K times are marked only by cell comments.
  - Some times have malformed formats (`17.06.42`, `18:00.0`, a trailing tab).
  - One cell holds a stray `f`.
  - "DNR", "DNF" and "--" are used interchangeably.
  - A few names have typos ("Nye. McKinley", trailing spaces).
  - The all-time list stopped updating in late September 2026, and a few times differ slightly from MileSplit (e.g. McBryde's Eye Opener, 16:15.81 vs 16:15.90).
- **Brand assets:** use the official seal and palette in `brand/`. Don't invent other official marks (no XC-specific logo or mascot has been provided).

## Product Principles

1. **Progress over raw times.** Every athlete view answers "are they getting better?" before "what did they run?"
2. **Enter once, calculate everything.** No PR, rank or record should ever be typed by hand.
3. **Fast at the course, deep at the desk.** One-handed phone lookup and entry, and full review on a laptop.
4. **The coach owns it.** No step should require a developer.
5. **Honest records.** Course context (fast courses, 3K vs 5K) is always visible, and record placements are confirmed, not assumed.

## Accessibility & Inclusion

- Readable outdoors on a phone in sunlight, with high contrast and large tap targets.
- Will be used by parents of all tech comfort levels.
- No formal standard has been specified, so target WCAG 2.2 AA.
