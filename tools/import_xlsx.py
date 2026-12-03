"""One-time import: GMC XC spreadsheets -> app/data.js (+ data.json, import-log.txt).

Usage: python3 tools/import_xlsx.py
Reads the two .xlsx files in the project root. Every cleanup is written to
app/import-log.txt so the coach can see exactly what changed.
"""
import json, re, datetime, pathlib
import openpyxl

ROOT = pathlib.Path(__file__).resolve().parent.parent
SEASON_XLSX = ROOT / "2026 Cross Country Stats - Copy for Weaver.xlsx"
LISTS_XLSX = ROOT / "Copy of GMC lists - XC.xlsx"
OUT = ROOT / "app"
log = []

FAST_COURSES = {"starlight"}
MEET_CODES = {"LC": "Low Country", "GC": "Greenville County", "SL": "Starlight", "WM": "Woodmont",
              "WNC": "WNC Carnival", "YJ": "Yellow Jacket", "SCA": "SCA", "BSN": "Alexander BSN",
              "EYE": "Eye Opener"}
COLS26 = ["J", "L", "N", "P", "R", "T", "V", "X", "Z", "AB", "AD", "AF", "AH"]


def col2(c):  # the "2025 same meet" column immediately right of each 2026 column
    from openpyxl.utils import get_column_letter, column_index_from_string
    return get_column_letter(column_index_from_string(c) + 1)


def parse_time(raw, where):
    if raw is None:
        return None, None
    s = str(raw).strip()
    if s == "":
        return None, None
    up = s.upper()
    if up in ("DNR", "DNF"):
        return None, up
    if s in ("--", "-"):
        return None, None
    m = re.match(r"^(\d{1,2})[:.](\d{2})(?:\.(\d{1,2}))?$", s)
    if not m:
        log.append(f"SKIPPED unreadable value {raw!r} at {where}")
        return None, None
    hund = (m[3] or "0").ljust(2, "0")
    secs = int(m[1]) * 60 + int(m[2]) + int(hund) / 100
    clean = f"{int(m[1])}:{m[2]}.{hund}"
    if clean != str(raw):
        log.append(f"FIXED time {raw!r} -> {clean} at {where}")
    return round(secs, 2), None


def clean_name(raw, where):
    s = re.sub(r"\s+", " ", str(raw)).strip()
    s2 = re.sub(r"^(\w+)\.\s", r"\1, ", s)  # "Nye. McKinley" -> "Nye, McKinley"
    if s2 != raw:
        log.append(f"FIXED name {raw!r} -> {s2!r} at {where}")
    last, _, first = s2.partition(",")
    return first.strip(), last.strip()


def slug(first, last):
    return re.sub(r"[^a-z]", "", (first + last).lower())


def is_3k(cell):
    return bool(cell.comment and "3k" in cell.comment.text.lower())


wb = openpyxl.load_workbook(SEASON_XLSX)
meets, athletes, results = [], [], []
meet_ids = {}


def add_meet(name, date, year):
    key = (name, year)
    if key not in meet_ids:
        mid = f"m{len(meets) + 1}"
        meet_ids[key] = mid
        meets.append({"id": mid, "name": name, "date": date, "season": year,
                      "fast": any(f in name.lower() for f in FAST_COURSES)})
    return meet_ids[key]


ws0 = wb["Boys"]
meet_cols = {}
for c in COLS26:
    head = str(ws0[f"{c}3"].value).split("\n")
    name = head[0].strip()
    date = None
    if len(head) > 1:
        mo, d, y = head[1].strip().split("/")
        date = f"20{y}-{int(mo):02d}-{int(d):02d}"
    meet_cols[c] = (add_meet(name, date, 2026), add_meet(name, None, 2025))

for gender, sheet in (("boys", "Boys"), ("girls", "Girls")):
    ws = wb[sheet]
    for r in range(6, 60):
        raw = ws[f"A{r}"].value
        if not raw or not str(raw).strip():
            stray = [f"{c.coordinate}={c.value!r}" for c in ws[r] if c.value not in (None, "") and not str(c.value).startswith("=")]
            if stray:
                log.append(f"SKIPPED stray values in empty row {sheet}!{r}: {', '.join(stray)}")
            continue
        first, last = clean_name(raw, f"{sheet}!A{r}")
        aid = slug(first, last)
        grad = ws[f"B{r}"].value
        note = (ws[f"I{r}"].value or "").strip()
        awards = []
        for code in re.findall(r"(?:ROW\s+([A-Z]+)|([A-Z]+)\s+ROW)", note):
            mc = code[0] or code[1]
            awards.append({"type": "ROW", "meet": MEET_CODES.get(mc, mc)})
        sp_cell = ws[f"C{r}"]
        sp, _ = parse_time(sp_cell.value, f"{sheet}!C{r}")
        athletes.append({"id": aid, "first": first, "last": last, "gender": gender,
                         "grad": int(grad) if grad else None, "note": note, "awards": awards,
                         "startPR": {"t": sp, "event": "3K" if is_3k(sp_cell) else "5K"} if sp else None})
        for c, (m26, m25) in meet_cols.items():
            for colL, mid in ((c, m26), (col2(c), m25)):
                cell = ws[f"{colL}{r}"]
                t, status = parse_time(cell.value, f"{sheet}!{colL}{r}")
                if t is None and status is None:
                    continue
                results.append({"a": aid, "m": mid, "event": "3K" if is_3k(cell) else "5K",
                                "t": t, "status": status})

# Runner-of-the-week log (Sheet1)
ws = wb["Sheet1"]
for row in ws.iter_rows(min_row=1, values_only=True):
    pass  # names already captured via the Notes column; Sheet1 only covers 8/29 (Nye, Tiernan)

# All-time lists
alltime = {}
lw = openpyxl.load_workbook(LISTS_XLSX)
roster = {f"{a['first']} {a['last']}".lower(): a for a in athletes}
for gender, ws in (("boys", lw.worksheets[0]), ("girls", lw.worksheets[1])):
    marks = []
    for row in ws.iter_rows(min_row=3):
        v = [c.value for c in row] + [None] * 6
        if not v[1]:
            continue
        name_team = str(v[2]).split("\n")
        name = name_team[0].strip()
        if v[5]:
            log.append(f"FIXED all-time name {name!r} -> {v[5]!r} (correction in column F)")
            name = str(v[5]).strip()
        t, _ = parse_time(v[1], f"{ws.title}!B{row[0].row}")
        meet_raw = str(v[4]).split("\n")
        mm = re.match(r"^(.*?)\s+(\d+)(?:st|nd|rd|th)\s+F$", meet_raw[0].strip())
        meet, place = (mm[1], int(mm[2])) if mm else (meet_raw[0].strip(), None)
        date = None
        if len(meet_raw) > 1:
            last_date = meet_raw[1].split(" - ")[-1].strip()
            date = datetime.datetime.strptime(last_date, "%b %d, %Y").date().isoformat()
        grad = int(v[3]) if v[3] else None
        if grad == 0:
            grad = None
        a = roster.get(name.lower())
        marks.append({"t": t, "name": name, "grad": grad, "meet": meet, "place": place, "date": date,
                      "fast": any(f in meet.lower() for f in FAST_COURSES), "athlete": a["id"] if a else None})
    alltime[gender] = marks

data = {"generated": datetime.date.today().isoformat(), "season": 2026, "meets": meets,
        "athletes": athletes, "results": results, "alltime": alltime,
        "source": {"season": SEASON_XLSX.name, "lists": LISTS_XLSX.name}}
OUT.mkdir(exist_ok=True)
(OUT / "data.json").write_text(json.dumps(data, indent=1))
(OUT / "data.js").write_text("window.GMC_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
(OUT / "import-log.txt").write_text("\n".join(log) + "\n")
print(f"{len(athletes)} athletes, {len(meets)} meets, {len(results)} results, "
      f"{len(alltime['boys'])}/{len(alltime['girls'])} all-time marks, {len(log)} log lines")
