/* GMC Cross Country: Season (progress rail) and Records (the perpetual plaque).
   Plain JS, no build step. Data comes from data.js (window.GMC_DATA).
   Store is the only place that persists anything; swap its internals for
   google.script.run calls when this moves into Apps Script. */
(function () {
  "use strict";

  const RAW = window.GMC_DATA;
  const SEASON = RAW.season;
  let D, athletesById, meetsById, meetOrder;

  /* ---------- persistence ---------- */
  const Store = {
    read(key, fallback) {
      try { const v = localStorage.getItem("gmc." + key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    write(key, value) {
      try { localStorage.setItem("gmc." + key, JSON.stringify(value)); } catch (e) { /* private mode: keep in memory */ }
    },
  };

  let engraved = Store.read("engraved", []);   // [{gender,event,athlete,t,meet,date,fast,at}]
  let imports = Store.read("imports", []);     // [{id, at, label, meet:{id,name,date,season,fast,isNew}, rows:[{a,newAthlete,t,status,event}]}]

  // The working data set: the spreadsheet import plus every MileSplit import, applied in order.
  function rebuild() {
    D = JSON.parse(JSON.stringify(RAW));
    for (const imp of imports) {
      if (imp.meet.isNew && !D.meets.some(m => m.id === imp.meet.id)) {
        const m = { id: imp.meet.id, name: imp.meet.name, date: imp.meet.date, season: imp.meet.season, fast: imp.meet.fast };
        let at = D.meets.length;
        const same = D.meets.map((x, i) => [x, i]).filter(([x]) => x.season === m.season);
        if (same.length) {
          const before = same.filter(([x]) => x.date && m.date && x.date <= m.date);
          at = before.length ? before[before.length - 1][1] + 1 : same[0][1];
        }
        D.meets.splice(at, 0, m);
      }
      if (!imp.meet.isNew && imp.meet.setDate) { const em = D.meets.find(m => m.id === imp.meet.id); if (em && !em.date) em.date = imp.meet.setDate; }
      for (const r of imp.rows) {
        if (r.newAthlete && !D.athletes.some(a => a.id === r.newAthlete.id)) D.athletes.push(Object.assign({ note: "", awards: [], startPR: null }, r.newAthlete));
        const aid = r.a || r.newAthlete.id;
        D.results = D.results.filter(x => !(x.a === aid && x.m === imp.meet.id && x.event === r.event));
        D.results.push({ a: aid, m: imp.meet.id, event: r.event, t: r.t, status: r.status || null });
      }
    }
    athletesById = Object.fromEntries(D.athletes.map(a => [a.id, a]));
    meetsById = Object.fromEntries(D.meets.map(m => [m.id, m]));
    meetOrder = Object.fromEntries(D.meets.map((m, i) => [m.id, i]));
  }
  rebuild();
  const state = Object.assign({
    gender: "girls", event: "5K", era: "all", year: null, q: "", fast: true, role: "coach", open: null,
    rankBy: "form", gainFrom: "start", show: "all",
  }, Store.read("prefs", {}));
  state.year = null; state.open = null; state.q = "";

  const savePrefs = () => Store.write("prefs", { gender: state.gender, event: state.event, era: state.era, fast: state.fast, role: state.role, rankBy: state.rankBy, gainFrom: state.gainFrom, show: state.show });

  /* ---------- formatting ---------- */
  const fmt = s => {
    if (s == null) return "";
    const m = Math.floor(s / 60), r = s - m * 60;
    return `${m}:${r.toFixed(2).padStart(5, "0")}`;
  };
  const fmtAxis = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmtDate = iso => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return `${MONTHS[m - 1]} ${d}, ${y}`;
  };
  const yearOf = iso => (iso ? Number(iso.slice(0, 4)) : null);
  const gy = g => (g ? "'" + String(g).slice(2) : "");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shortMeet = name => name.replace(/ Cross Country/g, "").replace(/ \(FULL\)/, "").replace(/Ed Boehmke /, "").replace(/Championships/, "Champs").replace(/Mike Moore /, "").replace(/ - part of the SCRunners XC Seri(es)?/, "").replace(/ - SCRunners XC Series/, "");
  // "Current" means on the 2026 roster: list marks are matched to roster athletes on import.
  const isCurrent = m => !!(m && m.athlete && athletesById[m.athlete]);
  const icon = name => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  const ICONS = {
    cut: '<path d="M4 20 14 10"/><path d="m14 10 3-3 3 3-3 3z"/><path d="M4 20h7"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    upload: '<path d="M12 15V4"/><path d="m7 9 5-5 5 5"/><path d="M5 15v4h14v-4"/>',
  };

  /* ---------- the model ---------- */
  function seasonResults(aid, event) {
    return D.results
      .filter(r => r.a === aid && r.event === event)
      .map(r => Object.assign({}, r, { meet: meetsById[r.m] }));
  }

  // Every official (engraved) mark for this gender/event, best per athlete.
  function officialMarks() {
    const base = state.event === "5K"
      ? D.alltime[state.gender].map(m => Object.assign({ src: "list", event: "5K" }, m))
      : [];
    const mine = engraved.filter(e => e.gender === state.gender && e.event === state.event).map(e => {
      const a = athletesById[e.athlete];
      return { src: "engraved", t: e.t, name: `${a.first} ${a.last}`, grad: a.grad, meet: e.meet, date: e.date, fast: e.fast, athlete: e.athlete, at: e.at };
    });
    const all = base.concat(mine).filter(m => state.fast || !m.fast);
    const best = new Map();
    for (const m of all) {
      const k = m.athlete || "name:" + m.name.toLowerCase();
      if (!best.has(k) || m.t < best.get(k).t) best.set(k, m);
    }
    const list = [...best.values()].sort((a, b) => a.t - b.t);
    let rank = 0, prevT = null;
    list.forEach((m, i) => { if (m.t !== prevT) rank = i + 1; m.rank = rank; prevT = m.t; });
    return list;
  }

  // 2026 marks that would beat the athlete's spot on the plaque, not yet engraved.
  function pendingMarks(official) {
    const byAthlete = new Map(official.filter(m => m.athlete).map(m => [m.athlete, m]));
    const out = [];
    for (const a of D.athletes) {
      if (a.gender !== state.gender) continue;
      const best = seasonResults(a.id, state.event)
        .filter(r => r.meet.season === SEASON && r.t != null && (state.fast || !r.meet.fast))
        .sort((x, y) => x.t - y.t)[0];
      if (!best) continue;
      const current = byAthlete.get(a.id);
      if (current && best.t >= current.t - 0.001) continue;
      // Same race already on the list (spreadsheet vs MileSplit rounding differs): not a new mark.
      if (current && current.date && best.meet.date === current.date) continue;
      out.push({
        athlete: a.id, name: `${a.first} ${a.last}`, grad: a.grad, t: best.t,
        meet: best.meet.name, date: best.meet.date, fast: best.meet.fast,
        from: current ? { rank: current.rank, t: current.t } : null,
      });
    }
    out.sort((x, y) => x.t - y.t);
    // Rank each waiting mark as if every waiting mark ahead of it were engraved too.
    out.forEach((p, i) => {
      p.would = official.filter(m => m.athlete !== p.athlete && m.t < p.t && !out.some(q => q.athlete === m.athlete)).length + i + 1;
    });
    return out;
  }

  function eraMatch(m) {
    if (state.year) return yearOf(m.date) === state.year;
    if (state.era === "current") return isCurrent(m);
    if (state.era === "2020s") return yearOf(m.date) >= 2020;
    if (state.era === "2010s") return yearOf(m.date) < 2020;
    return true;
  }
  const qMatch = m => !state.q || m.name.toLowerCase().includes(state.q.toLowerCase());

  /* ---------- actions ---------- */
  function engrave(list) {
    const at = new Date().toISOString();
    const added = list.map(p => ({ gender: state.gender, event: state.event, athlete: p.athlete, t: p.t, meet: p.meet, date: p.date, fast: p.fast, at }));
    engraved = engraved.concat(added);
    Store.write("engraved", engraved);
    renderWithMotion(added.map(a => a.athlete));
    const label = list.length === 1 ? `${list[0].name}'s ${fmt(list[0].t)} engraved at #${list[0].would}.` : `${list.length} marks engraved.`;
    toast(label, () => {
      const keys = new Set(added.map(a => a.at + a.athlete));
      engraved = engraved.filter(e => !keys.has(e.at + e.athlete));
      Store.write("engraved", engraved);
      render();
    });
  }

  let toastTimer;
  function toast(text, undo) {
    const el = document.querySelector(".toast");
    el.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Undo</button>' : ""}`;
    el.hidden = false;
    if (undo) el.querySelector("button").onclick = () => { el.hidden = true; undo(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 7000);
  }

  // FLIP: plates slide to their new slots, then the new plates are cut.
  function renderWithMotion(newIds) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const before = new Map();
    if (!reduce) document.querySelectorAll(".plate[data-key]").forEach(el => before.set(el.dataset.key, el.getBoundingClientRect().top));
    render();
    const fresh = new Set(newIds);
    document.querySelectorAll(".plate[data-key]").forEach(el => {
      if (fresh.has(el.dataset.athlete) && el.dataset.src === "engraved") {
        el.classList.add("cutting");
        el.addEventListener("animationend", e => { if (e.target === el) el.classList.remove("cutting"); });
        if (newIds.length === 1) el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      }
      if (reduce) return;
      const prev = before.get(el.dataset.key);
      if (prev == null) return;
      const dy = prev - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    });
  }

  /* ---------- rendering ---------- */
  const view = document.getElementById("view");

  function render() {
    const [tab, sub] = (location.hash || "#records").slice(1).split("/");
    document.querySelectorAll(".tabs a").forEach(a => {
      if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.querySelectorAll(".role button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.role === state.role)));
    if (tab === "season") return renderSeason();
    if (tab === "athletes") return renderAthletes(sub);
    if (tab === "meets") return renderMeets(sub);
    if (tab !== "records") return renderLater(tab);
    renderRecords();
  }

  function renderLater(tab) {
    const copy = {
    }[tab] || ["Not found", "That page doesn't exist."];
    document.title = `${copy[0]} · GMC Cross Country`;
    view.innerHTML = `<section class="later"><h1>${copy[0]}</h1><p>${copy[1]}</p><p><a href="#records">Go to Records</a></p></section>`;
  }

  // Meet cell: the meet name truncates first; the annotation after it always shows in full.
  const meetCell = (name, notes) =>
    `<span class="mt"><span class="mn">${esc(shortMeet(name))}</span>${notes.length ? `<span class="mx">${notes.map(n => "&nbsp;· " + n).join("")}</span>` : ""}</span>`;

  function plateHTML(m, isRecord, moving) {
    const now = isCurrent(m);
    const key = (m.athlete || m.name) + "|" + m.t;
    const open = state.open === key;
    const cls = ["plate", now ? "now" : "", isRecord ? "record" : ""].join(" ");
    const tags = [
      now && !isRecord ? '<span class="tag now">Current</span>' : "",
    ].join("");
    return `<li>
      <div class="${cls}" role="button" tabindex="0" aria-expanded="${open}" data-key="${esc(key)}" data-athlete="${esc(m.athlete || "")}" data-src="${m.src}">
        <span class="rk">${m.rank}</span>
        <span class="tm">${fmt(m.t)}</span>
        <span class="nm" title="${esc(m.name)}">${esc(m.name)}</span>
        <span class="gy">${gy(m.grad)}</span>
        ${meetCell(m.meet, [m.fast ? `<b>${moving ? "fast" : "fast course"}</b>` : "", moving ? `<b class="move">moving to #${moving.would}</b>` : ""].filter(Boolean))}
        <span class="dt">${fmtDate(m.date)}</span>
        <span class="st">${tags}</span>
      </div>
      ${open ? detailHTML(m) : ""}
    </li>`;
  }

  function blankHTML(p) {
    const from = p.from ? `from #${p.from.rank}` : "new to the list";
    return `<li>
      <div class="blank" data-athlete="${esc(p.athlete)}">
        <span class="stamp">Unconfirmed · #${p.would} if engraved</span>
        <span class="rk" aria-hidden="true">–</span>
        <span class="tm">${fmt(p.t)}</span>
        <span class="nm" title="${esc(p.name)}">${esc(p.name)}</span>
        <span class="gy">${gy(p.grad)}</span>
        ${meetCell(p.meet, [p.fast ? "<b>fast course</b>" : "", from].filter(Boolean))}
        <span class="dt">${fmtDate(p.date)}</span>
        <span class="st"><button type="button" class="engrave" data-engrave="${esc(p.athlete)}" aria-label="Engrave ${esc(p.name)} ${fmt(p.t)} at number ${p.would}">${icon("cut")}Engrave</button></span>
      </div>
    </li>`;
  }

  function detailHTML(m) {
    const a = m.athlete && athletesById[m.athlete];
    const engravedLine = m.src === "engraved"
      ? `<p class="muted">Engraved by the coach on ${fmtDate(m.at.slice(0, 10))} from 2026 results.</p>`
      : `<p class="muted">From the MileSplit all-time list${m.place ? `, placed ${m.place}${["th","st","nd","rd"][m.place % 10 > 3 || [11,12,13].includes(m.place % 100) ? 0 : m.place % 10]} overall` : ""}.</p>`;
    if (!a) {
      return `<div class="detail"><div><h3>${esc(m.name)}</h3>${engravedLine}<p>Class of ${m.grad || "unknown"}. Not on the 2026 roster, so this mark comes only from the list.</p></div></div>`;
    }
    return athleteDetail(a, engravedLine);
  }

  function athleteDetail(a, intro) {
    const rows = ["5K", "3K"].flatMap(ev => seasonResults(a.id, ev).filter(r => r.meet.season === SEASON && (r.t != null || r.status)).map(r => ({ r, ev })))
      .sort((x, y) => meetOrder[x.r.m] - meetOrder[y.r.m]);
    const last = new Map(D.results.filter(r => r.a === a.id).map(r => [meetsById[r.m].name + "|" + meetsById[r.m].season + "|" + r.event, r]));
    const tr = rows.map(({ r, ev }) => {
      const prior = last.get(r.meet.name + "|" + (SEASON - 1) + "|" + ev);
      let delta = "";
      if (r.t != null && prior && prior.t != null) {
        const d = r.t - prior.t;
        delta = `<span class="${d < 0 ? "delta-up" : "delta-down"}" title="vs ${SEASON - 1} same meet (${fmt(prior.t)})">${d < 0 ? "−" : "+"}${Math.abs(d).toFixed(1)}s</span>`;
      }
      return `<tr><td>${esc(shortMeet(r.meet.name))}${ev === "3K" ? " · 3K" : ""}${r.meet.fast ? " · fast" : ""}</td><td>${r.t != null ? fmt(r.t) : r.status}</td><td>${delta}</td></tr>`;
    }).join("");
    const awards = a.awards.map(w => `<span class="tag now award">Runner of the Week · ${esc(w.meet)}</span>`).join("");
    const note = state.role === "coach" && a.note
      ? `<div class="private">${icon("lock")}<span><b>Coach note</b> (only you see this): ${esc(a.note)}</span></div>` : "";
    return `<div class="detail">
      <div><h3>${esc(a.first)} ${esc(a.last)} · Class of ${a.grad}</h3>${intro}<p><a href="#athletes/${esc(a.id)}">Full profile</a></p>${awards ? `<div>${awards}</div>` : ""}</div>
      <div><h3>${SEASON} season</h3><table><tbody>${tr || '<tr><td class="muted">No results yet</td></tr>'}</tbody></table>
      <p class="muted" style="font-size:12px;margin:6px 0 0">Green and red compare with the same meet in ${SEASON - 1}.</p></div>
      ${note}
    </div>`;
  }

  function renderRecords() {
    const official = officialMarks();
    const pending = state.role === "coach" ? pendingMarks(official) : [];
    const pendingBy = new Map(pending.map(p => [p.athlete, p]));
    const shownOfficial = official.filter(m => eraMatch(m) && qMatch(m));
    const shownPending = pending.filter(p => eraMatch(p) && qMatch(p));
    const recordT = official[0] && official[0].t;
    const G = state.gender === "girls" ? "Girls" : "Boys";
    const hiddenFast = state.fast ? 0 : (state.event === "5K" ? D.alltime[state.gender].filter(m => m.fast).length : 0);
    const years = official.map(m => yearOf(m.date)).filter(Boolean);
    document.title = `${G} ${state.event} records · GMC Cross Country`;

    // interleave blank plates at their would-be slots
    const items = [];
    let pi = 0;
    for (const m of shownOfficial) {
      while (pi < shownPending.length && shownPending[pi].t < m.t) items.push(blankHTML(shownPending[pi++]));
      items.push(plateHTML(m, m.t === recordT && m.rank === 1, m.athlete && pendingBy.get(m.athlete)));
    }
    while (pi < shownPending.length) items.push(blankHTML(shownPending[pi++]));

    const filtered = state.era !== "all" || state.year || state.q;
    const empty = !items.length ? `<li class="empty"><b>No marks match</b>${state.q ? `Nobody named “${esc(state.q)}” on this list.` : "Nothing in this range."}<br><button type="button" class="btn ghost" data-clear>Show the whole list</button></li>` : "";
    const note = state.event === "3K"
      ? `<p class="board-note">No historical 3K list was imported. This plaque starts with ${SEASON} results.</p>`
      : (hiddenFast ? `<p class="board-note"><b>${hiddenFast} Starlight marks hidden.</b> Ranks are counted without the fast course.</p>` : "");

    view.innerHTML = `
      <div class="band" role="toolbar" aria-label="Filter the records">
        <div class="seg" role="group" aria-label="Team">
          <button type="button" data-gender="boys" aria-pressed="${state.gender === "boys"}">Boys</button>
          <button type="button" data-gender="girls" aria-pressed="${state.gender === "girls"}">Girls</button>
        </div>
        <div class="band-more">
        <div class="field"><label for="f-event">Event</label>
          <select id="f-event"><option value="5K"${state.event === "5K" ? " selected" : ""}>5000m XC</option><option value="3K"${state.event === "3K" ? " selected" : ""}>3000m XC</option></select></div>
        <div class="field"><label for="f-era">Show</label>
          <select id="f-era">
            <option value="all"${state.era === "all" ? " selected" : ""}>All years</option>
            <option value="current"${state.era === "current" ? " selected" : ""}>Current team</option>
            <option value="2020s"${state.era === "2020s" ? " selected" : ""}>2020 to now</option>
            <option value="2010s"${state.era === "2010s" ? " selected" : ""}>2010 to 2019</option>
          </select></div>
        ${state.year ? `<button type="button" class="yearchip" data-year-clear aria-label="Clear ${state.year} filter">${state.year} ${icon("x")}</button>` : ""}
        </div>
        <div class="field search"><label for="f-q">Find a runner</label>
          <input id="f-q" type="search" placeholder="Name" value="${esc(state.q)}" autocomplete="off"></div>
        <label class="toggle"><span>Count Starlight<small>Fast course</small></span>
          <span class="switch"><input type="checkbox" id="f-fast"${state.fast ? " checked" : ""}><span></span></span></label>
      </div>
      <div class="records">
        <section class="board" aria-labelledby="board-title">
          <div class="board-head">
            <h1 id="board-title">${G} ${state.event} · All-time</h1>
            <p>${official.length} athletes${years.length ? ` · ${Math.min(...years)}–${Math.max(...years)}` : ""}${filtered ? ` · showing ${shownOfficial.length}` : ""}</p>
          </div>
          ${note}
          <div class="cols" aria-hidden="true"><span>Rank</span><span>Time</span><span>Athlete</span><span>Class</span><span>Meet</span><span>Date</span><span></span></div>
          <ol class="stack">${items.join("") || empty}</ol>
        </section>
        <aside class="side">
          ${state.role === "coach" ? queueHTML(pending) : onListHTML(official)}
          ${railHTML(official, pending)}
        </aside>
      </div>`;
  }

  /* ---------- Season: the progress rail ---------- */
  function seasonRows() {
    const rows = [], missing = [];
    for (const a of D.athletes) {
      if (a.gender !== state.gender) continue;
      const rs = seasonResults(a.id, state.event)
        .filter(r => r.meet.season === SEASON && r.t != null && (state.fast || !r.meet.fast))
        .sort((x, y) => meetOrder[x.m] - meetOrder[y.m]);
      if (!rs.length) { missing.push(a); continue; }
      const times = rs.map(r => r.t);
      const best = Math.min(...times);
      const form = state.rankBy === "best" ? best : state.rankBy === "last" ? times[times.length - 1] : Math.min(...times.slice(-3));
      const start = a.startPR && a.startPR.event === state.event ? a.startPR.t : null;
      const first = times[0], latest = times[times.length - 1];
      const base = state.gainFrom === "first" ? first : start;
      rows.push({ a, rs, best, form, start, first, latest, base, gain: base != null ? best - base : null,
        bestMeet: rs.find(r => r.t === best).meet, lastMeet: rs[rs.length - 1].meet });
    }
    rows.sort((x, y) => x.form - y.form);
    rows.forEach((r, i) => { r.rank = i + 1; r.gap = i ? r.form - rows[i - 1].form : null; });
    return { rows, missing };
  }

  const fmtDelta = d => {
    const s = Math.abs(d), m = Math.floor(s / 60), r = s - m * 60;
    return (d < 0 ? "−" : "+") + (m ? `${m}:${r.toFixed(1).padStart(4, "0")}` : r.toFixed(1));
  };

  function rosterPlateHTML(r, selected) {
    const name = `${r.a.first} ${r.a.last}`;
    return `<li><div class="plate now rplate${selected ? " sel" : ""}" role="option" tabindex="${selected ? 0 : -1}" aria-selected="${selected}" data-pick="${esc(r.a.id)}">
      <span class="rk">${r.rank}</span>
      <span class="nm" title="${esc(name)}">${esc(name)}</span>
      <span class="tm">${fmt(r.form)}</span>
      <span class="gp">${r.gap == null ? "—" : "+" + r.gap.toFixed(1)}</span>
    </div></li>`;
  }

  // The selected runner's season, drawn at the container's real pixel width.
  function drawChart(host, r) {
    const W = Math.max(280, host.clientWidth), H = W < 520 ? 220 : 280;
    const pad = { l: 54, r: 16, t: 16, b: 46 };
    const pts26 = r.rs.map(x => ({ meet: x.meet, t: x.t }));
    const prior = new Map(D.results.filter(x => x.a === r.a.id && x.event === state.event && x.t != null && meetsById[x.m].season === SEASON - 1)
      .map(x => [meetsById[x.m].name, x.t]));
    const pts25 = pts26.map((p, i) => ({ i, t: prior.get(p.meet.name) })).filter(p => p.t != null);
    const vals = pts26.map(p => p.t).concat(pts25.map(p => p.t), r.start != null ? [r.start] : []);
    const yLo = Math.floor((Math.min(...vals) - 10) / 30) * 30, yHi = Math.ceil((Math.max(...vals) + 10) / 30) * 30;
    const n = pts26.length;
    const inset = 28, x0 = pad.l + inset, x1 = W - pad.r - inset;
    const X = i => (n === 1 ? (x0 + x1) / 2 : x0 + (i / (n - 1)) * (x1 - x0));
    const Y = t => pad.t + ((t - yLo) / (yHi - yLo)) * (H - pad.t - pad.b);   // faster = higher
    const stepY = (yHi - yLo) > 240 ? 60 : 30;
    let grid = "";
    for (let t = yLo; t <= yHi; t += stepY) {
      grid += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(t)}" y2="${Y(t)}" class="g"/><text x="${pad.l - 8}" y="${Y(t) + 4}" class="ya" text-anchor="end">${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}</text>`;
    }
    const abbr = nm => shortMeet(nm).replace(/ Invitational/, "").replace(/Travel Trip /, "").replace(/Alexander /, "").replace(/ Champs/, "").replace(/Regions @ Landrum/, "Regions").replace(/State Qualifiers/, "State Q").replace(/Greenville County/, "Gvl County");
    const every = n > 1 ? Math.max(1, Math.ceil(96 / ((x1 - x0) / (n - 1)))) : 1;
    const xl = pts26.map((p, i) => i % every && i !== n - 1 ? "" : `<text x="${X(i)}" y="${H - pad.b + 20}" class="xa" text-anchor="middle">${esc(abbr(p.meet.name))}</text>`).join("");
    const line = (ps, xf) => ps.map((p, k) => `${k ? "L" : "M"}${xf(p)},${Y(p.t)}`).join("");
    const startLine = r.start != null ? `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(r.start)}" y2="${Y(r.start)}" class="base"/><text x="${pad.l + 4}" y="${Y(r.start) - 6}" class="bl">PR coming in ${fmt(r.start)}</text>` : "";
    const l25 = pts25.length > 1 ? `<path d="${line(pts25, p => X(p.i))}" class="l25"/>` : "";
    const d25 = pts25.map(p => `<circle cx="${X(p.i)}" cy="${Y(p.t)}" r="3.5" class="d25"><title>${SEASON - 1} ${esc(shortMeet(pts26[p.i].meet.name))}: ${fmt(p.t)}</title></circle>`).join("");
    const d26 = pts26.map((p, i) => {
      const isBest = p.t === r.best;
      return `<circle cx="${X(i)}" cy="${Y(p.t)}" r="${isBest ? 7 : 4.5}" class="${isBest ? "dbest" : "d26"}${p.meet.fast ? " fast" : ""}"><title>${esc(shortMeet(p.meet.name))}${p.meet.fast ? " (fast course)" : ""}: ${fmt(p.t)}</title></circle>`;
    }).join("");
    const bi = pts26.findIndex(p => p.t === r.best);
    const bestLbl = `<text x="${X(bi)}" y="${Y(r.best) - 13}" class="bv" text-anchor="${bi === n - 1 ? "end" : bi === 0 ? "start" : "middle"}">${fmt(r.best)}</text>`;
    host.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${r.a.first} ${r.a.last}'s ${SEASON} ${state.event} races: ` + pts26.map(p => `${shortMeet(p.meet.name)} ${fmt(p.t)}`).join(", "))}">
      ${grid}${startLine}${l25}${d25}<path d="${line(pts26.map((p, i) => ({ ...p, i })), p => X(p.i))}" class="l26"/>${d26}${bestLbl}${xl}</svg>`;
  }

  function runnerCardHTML(r) {
    const a = r.a;
    const awards = a.awards.map(w => `<span class="tag now">Runner of the Week · ${esc(w.meet)}</span>`).join("");
    const prior = new Map(D.results.filter(x => x.a === a.id && x.event === state.event && meetsById[x.m].season === SEASON - 1).map(x => [meetsById[x.m].name, x]));
    let bestSoFar = r.start != null ? r.start : Infinity;
    const all26 = seasonResults(a.id, state.event).filter(x => x.meet.season === SEASON && (x.t != null || x.status)).sort((x, y) => meetOrder[x.m] - meetOrder[y.m]);
    const tr = all26.map(x => {
      const p = prior.get(x.meet.name);
      let pr = "";
      if (x.t != null && (state.fast || !x.meet.fast)) { if (x.t < bestSoFar) { pr = '<span class="tag pr">PR</span>'; bestSoFar = x.t; } }
      const d = x.t != null && p && p.t != null ? x.t - p.t : null;
      return `<tr${!state.fast && x.meet.fast ? ' class="off"' : ""}>
        <td>${esc(shortMeet(x.meet.name))}${x.meet.fast ? ' <span class="fastnote">fast course</span>' : ""}</td>
        <td class="dt">${fmtDate(x.meet.date)}</td>
        <td class="t">${x.t != null ? fmt(x.t) : x.status} ${pr}</td>
        <td class="t2">${p && p.t != null ? fmt(p.t) : "—"}</td>
        <td class="${d == null ? "" : d < 0 ? "delta-up" : "delta-down"}">${d == null ? "" : fmtDelta(d)}</td></tr>`;
    }).join("");
    const gainLabel = state.gainFrom === "first" ? "Gain vs first race" : "Gain vs PR in";
    const note = state.role === "coach" && a.note
      ? `<div class="private">${icon("lock")}<span><b>Coach note</b> (only you see this): ${esc(a.note)}</span></div>` : "";
    return `<section class="runner panel" aria-labelledby="runner-name">
      <div class="runner-head"><h2 id="runner-name">${esc(a.first)} ${esc(a.last)} · ${gy(a.grad)}</h2><p>#${r.rank} on the team · ${r.rs.length} ${state.event} race${r.rs.length === 1 ? "" : "s"} · <a href="#athletes/${esc(a.id)}">Full profile</a></p></div>
      ${awards ? `<div class="awards">${awards}</div>` : ""}
      <dl class="stats">
        <div><dt>PR coming in</dt><dd>${r.start != null ? fmt(r.start) : "—"}</dd></div>
        <div><dt>First ${SEASON} race</dt><dd>${fmt(r.first)}</dd></div>
        <div><dt>Season best</dt><dd>${fmt(r.best)}</dd></div>
        <div><dt>Latest</dt><dd>${fmt(r.latest)}</dd></div>
        <div><dt>${gainLabel}</dt><dd class="${r.gain == null ? "" : r.gain < 0 ? "delta-up" : r.gain > 0 ? "delta-down" : ""}">${r.gain == null ? "—" : fmtDelta(r.gain)}</dd></div>
      </dl>
      <div class="chart-legend" aria-hidden="true"><span><i class="k26"></i>${SEASON}</span><span><i class="k25"></i>${SEASON - 1}, same meets</span>${r.start != null ? '<span><i class="kbase"></i>PR coming in</span>' : ""}<span><i class="kbest"></i>Season best</span></div>
      <div class="chart" data-chart="${esc(a.id)}"></div>
      <table class="meets"><thead><tr><th>Meet</th><th class="dt">Date</th><th>${SEASON}</th><th>${SEASON - 1}</th><th>Change</th></tr></thead><tbody>${tr}</tbody></table>
      ${note}
    </section>`;
  }

  let chartRow = null;
  function renderSeason() {
    const { rows, missing } = seasonRows();
    const G = state.gender === "girls" ? "Girls" : "Boys";
    document.title = `${G} ${state.event} season · GMC Cross Country`;
    if (!rows.some(r => r.a.id === state.sel)) state.sel = rows[0] && rows[0].a.id;
    const sel = rows.find(r => r.a.id === state.sel);
    const split = rows.length >= 5 ? rows[4].form - rows[0].form : null;
    const lastMeet = rows.length ? rows.map(r => r.lastMeet).sort((p, q) => meetOrder[q.id] - meetOrder[p.id])[0] : null;
    const rankLabel = { form: "Recent form", best: "Season best", last: "Last race" }[state.rankBy];
    const items = [];
    rows.forEach((r, i) => {
      items.push(rosterPlateHTML(r, r === sel));
      if (i === 4 && rows.length > 5) items.push(`<li class="cut gold" aria-hidden="true"><span>Scoring five${split != null ? ` · 1–5 split ${split.toFixed(1)}s` : ""}</span></li>`);
      if (i === 6 && rows.length > 7) items.push(`<li class="cut" aria-hidden="true"><span>Varsity cut</span></li>`);
    });
    const other = state.event === "5K" ? "3K" : "5K";
    const missNote = missing.length
      ? `<p class="board-note">${missing.length} ${missing.length === 1 ? "runner has" : "runners have"} no ${SEASON} ${state.event} result${state.fast ? "" : " off the fast course"}. <button type="button" class="inline-link" data-event="${other}">See ${other}</button></p>` : "";

    view.innerHTML = `
      <div class="band" role="toolbar" aria-label="Filter the season">
        <div class="seg" role="group" aria-label="Team">
          <button type="button" data-gender="boys" aria-pressed="${state.gender === "boys"}">Boys</button>
          <button type="button" data-gender="girls" aria-pressed="${state.gender === "girls"}">Girls</button>
        </div>
        <div class="band-more">
          <div class="field"><label for="f-event">Event</label>
            <select id="f-event"><option value="5K"${state.event === "5K" ? " selected" : ""}>5000m XC</option><option value="3K"${state.event === "3K" ? " selected" : ""}>3000m XC</option></select></div>
          <div class="field"><label for="s-rank">Rank by</label>
            <select id="s-rank">
              <option value="form"${state.rankBy === "form" ? " selected" : ""}>Recent form (best of last 3)</option>
              <option value="best"${state.rankBy === "best" ? " selected" : ""}>Season best</option>
              <option value="last"${state.rankBy === "last" ? " selected" : ""}>Last race</option>
            </select></div>
          <div class="field"><label for="s-gain">Gain from</label>
            <select id="s-gain">
              <option value="start"${state.gainFrom === "start" ? " selected" : ""}>PR coming into ${SEASON}</option>
              <option value="first"${state.gainFrom === "first" ? " selected" : ""}>First ${SEASON} race</option>
            </select></div>
        </div>
        <label class="toggle"><span>Count Starlight<small>Fast course</small></span>
          <span class="switch"><input type="checkbox" id="f-fast"${state.fast ? " checked" : ""}><span></span></span></label>
      </div>
      <div class="season">
        <section class="board roster${state.rosterAll ? " all" : ""}" aria-labelledby="season-title">
          <div class="board-head">
            <h1 id="season-title">${G} ${state.event} · by ${rankLabel.toLowerCase()}</h1>
            <p>${rows.length} runners${lastMeet ? ` · through ${esc(shortMeet(lastMeet.name))}` : ""}</p>
          </div>
          ${missNote}
          <div class="rcols" aria-hidden="true"><span>#</span><span>Athlete</span><span>${state.rankBy === "form" ? "Form" : state.rankBy === "best" ? "Best" : "Last"}</span><span class="r">Gap</span></div>
          <ol class="stack" role="listbox" aria-label="Runners, ranked by ${rankLabel.toLowerCase()}">${items.join("") || `<li class="empty"><b>No ${state.event} results yet</b>Nobody on the ${G.toLowerCase()} team has run a ${SEASON} ${state.event}${state.fast ? "" : " away from Starlight"}.</li>`}</ol>
          ${rows.length > 10 ? `<button type="button" class="btn ghost on-navy more-runners" data-roster-toggle>${state.rosterAll ? "Show the top ten" : `Show all ${rows.length} runners`}</button>` : ""}
        </section>
        ${sel ? runnerCardHTML(sel) : ""}
        ${packTrendHTML()}
      </div>`;
    chartRow = sel || null;
    const host = view.querySelector(".chart");
    if (host && sel) drawChart(host, sel);
  }

  /* ---------- Athletes: the personal plaque ---------- */
  const EVENTS = ["5K", "3K"];
  const EVENT_LABEL = { "5K": "5000m", "3K": "3000m" };

  function personalBests(a) {
    const out = {};
    for (const ev of EVENTS) {
      const cands = D.results.filter(r => r.a === a.id && r.event === ev && r.t != null)
        .map(r => ({ t: r.t, meet: meetsById[r.m].name, date: meetsById[r.m].date, season: meetsById[r.m].season, fast: meetsById[r.m].fast }));
      if (a.startPR && a.startPR.event === ev && a.startPR.t) cands.push({ t: a.startPR.t, meet: null, date: null, season: null, fast: false, prior: true });
      if (ev === "5K") D.alltime[a.gender].filter(m => m.athlete === a.id).forEach(m => cands.push({ t: m.t, meet: m.meet, date: m.date, season: yearOf(m.date), fast: m.fast }));
      if (!cands.length) { out[ev] = null; continue; }
      const best = cands.reduce((p, q) => (q.t < p.t ? q : p));
      const slow = cands.filter(c => !c.fast);
      const bestOff = slow.length ? slow.reduce((p, q) => (q.t < p.t ? q : p)) : null;
      out[ev] = { best, bestOff: best.fast ? bestOff : null };
    }
    return out;
  }

  function prPlate(ev, pr, label, cls) {
    if (!pr) return `<div class="prplate blank-pr"><span class="pl">${EVENT_LABEL[ev]} PR</span><span class="pt">—</span><span class="pm">No ${ev} races yet</span></div>`;
    const where = pr.prior ? `Before ${SEASON}` : `${esc(shortMeet(pr.meet))}${pr.date ? " · " + fmtDate(pr.date) : ""}${pr.fast ? " · fast course" : ""}`;
    return `<div class="prplate ${cls || ""}"><span class="pl">${label}</span><span class="pt">${fmt(pr.t)}</span><span class="pm">${where}</span></div>`;
  }

  function racePlate(r, prT, prior) {
    const m = meetsById[r.m];
    const isPR = r.t != null && prT != null && Math.abs(r.t - prT) < 0.005;
    const d = r.t != null && prior && prior.t != null ? r.t - prior.t : null;
    const title = `${m.name}${m.date ? ", " + fmtDate(m.date) : ""}${r.event === "3K" ? ", 3000m" : ""}${m.fast ? ", fast course" : ""}`;
    return `<li class="race${isPR ? " pr" : ""}${r.t == null ? " st" : ""}" title="${esc(title)}">
      <span class="rm">${esc(shortMeet(m.name).replace(/ Invitational/, ""))}${r.event === "3K" ? " · 3K" : ""}</span>
      <span class="rt">${r.t != null ? fmt(r.t) : esc(r.status)}</span>
      <span class="rx">${isPR ? "<b>PR</b>" : ""}${m.fast ? `<i>fast</i>` : ""}${d != null ? `<em class="${d < 0 ? "up" : "dn"}">${fmtDelta(d)}</em>` : ""}</span>
    </li>`;
  }

  function renderAthletes(sub) {
    const roster = D.athletes.filter(a => a.gender === state.gender).sort((p, q) => (p.last + p.first).localeCompare(q.last + q.first));
    let a = sub && athletesById[sub];
    if (a && a.gender !== state.gender) { state.gender = a.gender; savePrefs(); return renderAthletes(sub); }
    if (!a) a = athletesById[state.athlete] && athletesById[state.athlete].gender === state.gender ? athletesById[state.athlete] : roster[0];
    state.athlete = a.id;
    document.title = `${a.first} ${a.last} · GMC Cross Country`;
    const q = (state.aq || "").toLowerCase();
    const shown = roster.filter(x => !q || (x.first + " " + x.last).toLowerCase().includes(q));
    const list = shown.map(x => `<li><a href="#athletes/${esc(x.id)}" class="${x.id === a.id ? "on" : ""}"${x.id === a.id ? ' aria-current="page"' : ""}><span>${esc(x.last)}, ${esc(x.first)}</span><small>${gy(x.grad)}</small></a></li>`).join("");
    const pb = personalBests(a);
    const plates = [];
    for (const ev of EVENTS) {
      const p = pb[ev];
      if (!p && ev !== "5K" && !pb["5K"]) continue;
      plates.push(prPlate(ev, p && p.best, `${EVENT_LABEL[ev]} PR`, ""));
      if (p && p.bestOff) plates.push(prPlate(ev, p.bestOff, `${EVENT_LABEL[ev]} · off fast course`, "off"));
    }
    // all-time list standing (official, with any unconfirmed mark for the coach)
    let standing = "";
    const saved = { gender: state.gender, event: state.event };
    state.event = "5K";
    const official = officialMarks();
    const mine = official.find(m => m.athlete === a.id);
    const pend = state.role === "coach" ? pendingMarks(official).find(p => p.athlete === a.id) : null;
    state.event = saved.event;
    if (pend) standing = `<p class="standing"><b>#${pend.would} on the ${a.gender} all-time 5K list</b> if the coach engraves ${fmt(pend.t)}${mine ? ` · now #${mine.rank} (${fmt(mine.t)})` : " · not on the list yet"} · <a href="#records">Records</a></p>`;
    else if (mine) standing = `<p class="standing"><b>#${mine.rank} on the ${a.gender} all-time 5K list</b> · ${fmt(mine.t)}${state.fast ? "" : " (fast course excluded)"} · <a href="#records">Records</a></p>`;
    // seasons
    const mine26 = D.results.filter(r => r.a === a.id);
    const seasons = [...new Set(mine26.map(r => meetsById[r.m].season))].sort((p, q) => q - p);
    const prior = new Map(mine26.filter(r => meetsById[r.m].season === SEASON - 1).map(r => [meetsById[r.m].name + "|" + r.event, r]));
    const rowsHTML = seasons.map(y => {
      const rs = mine26.filter(r => meetsById[r.m].season === y).sort((p, q) => meetOrder[p.m] - meetOrder[q.m]);
      const ran = rs.filter(r => r.t != null).length;
      return `<section class="season-row${y === SEASON ? "" : " past"}" aria-label="${y} season">
        <h3>${y} season · ${ran} race${ran === 1 ? "" : "s"}${y === SEASON ? "" : ""}</h3>
        <ol class="races">${rs.map(r => racePlate(r, pb[r.event] && pb[r.event].best.t, y === SEASON ? prior.get(meetsById[r.m].name + "|" + r.event) : null)).join("")}</ol>
      </section>`;
    }).join("") || `<p class="board-note">No races recorded yet.</p>`;
    const awards = a.awards.map(w => `<span class="tag light">Runner of the Week · ${esc(w.meet)}</span>`).join("");
    const note = state.role === "coach" && a.note
      ? `<div class="private onboard">${icon("lock")}<span><b>Coach note</b> (only you see this): ${esc(a.note)}</span></div>` : "";

    view.innerHTML = `
      <div class="band" role="toolbar" aria-label="Choose a runner">
        <div class="seg" role="group" aria-label="Team">
          <button type="button" data-gender="boys" aria-pressed="${state.gender === "boys"}">Boys</button>
          <button type="button" data-gender="girls" aria-pressed="${state.gender === "girls"}">Girls</button>
        </div>
        <div class="field search"><label for="a-q">Find a runner</label>
          <input id="a-q" type="search" placeholder="Name" value="${esc(state.aq || "")}" autocomplete="off"></div>
        <div class="field picker"><label for="a-pick">Runner</label>
          <select id="a-pick">${roster.map(x => `<option value="${esc(x.id)}"${x.id === a.id ? " selected" : ""}>${esc(x.last)}, ${esc(x.first)} · ${gy(x.grad)}</option>`).join("")}</select></div>
        <label class="toggle"><span>Count Starlight<small>Fast course</small></span>
          <span class="switch"><input type="checkbox" id="f-fast"${state.fast ? " checked" : ""}><span></span></span></label>
      </div>
      <div class="athletes">
        <nav class="panel roster-list" aria-label="${state.gender === "girls" ? "Girls" : "Boys"} roster">
          <h2>${state.gender === "girls" ? "Girls" : "Boys"} · ${roster.length} runners</h2>
          <ul>${list || `<li class="muted">Nobody matches “${esc(state.aq)}”.</li>`}</ul>
        </nav>
        <article class="board profile" aria-labelledby="ath-name">
          <header class="profile-head">
            <div><h1 id="ath-name">${esc(a.first)} ${esc(a.last)}</h1><p>Class of ${a.grad} · ${a.gender === "girls" ? "Girls" : "Boys"} cross country</p></div>
            ${awards ? `<div class="awards">${awards}</div>` : ""}
          </header>
          <div class="prs">${plates.join("")}</div>
          ${standing}
          ${rowsHTML}
          <p class="board-note legend-note">PR marks the runner's fastest time in that event. Green and red compare with the same meet in ${SEASON - 1}.</p>
          ${note}
        </article>
      </div>`;
  }

  /* ---------- Meets + MileSplit import ---------- */
  const TEAM_RE = /greer|\bgmc\b|middle college/i;
  const TIME_RE = /\b(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\b/g;
  const norm = x => x.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  const slugId = (first, last) => (first + last).toLowerCase().replace(/[^a-z]/g, "");

  // Pull GMC rows out of pasted MileSplit / Athletic.net / Hy-Tek text. Tolerant by design:
  // a row is any line naming the team that carries a time or a DNF/DNS status.
  function parseResults(text, raceGender, event) {
    const out = [], seen = new Set();
    let other = 0;
    const roster = D.athletes.filter(a => raceGender === "auto" || a.gender === raceGender);
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const HAS_TIME = /\d{1,2}:\d{2}/;
    const used = new Set();
    for (let i = 0; i < lines.length; i++) {
      if (!TEAM_RE.test(lines[i])) continue;
      // Build the row around the team cell: copied tables may put every cell on its own line.
      const parts = [lines[i]];
      used.add(i);
      if (!HAS_TIME.test(lines[i])) {
        for (let k = i + 1; k < Math.min(lines.length, i + 4); k++) { if (TEAM_RE.test(lines[k])) break; parts.push(lines[k]); used.add(k); if (HAS_TIME.test(lines[k])) break; }
      }
      for (let k = i - 1; k >= Math.max(0, i - 3); k--) { if (HAS_TIME.test(lines[k]) || TEAM_RE.test(lines[k]) || used.has(k)) break; parts.unshift(lines[k]); used.add(k); }
      const line = parts.join(" ");
      const times = [...line.matchAll(TIME_RE)];
      const status = /\bDNF\b/i.test(line) ? "DNF" : /\b(DNS|DNR|SCR)\b/i.test(line) ? "DNR" : null;
      if (!times.length && !status) continue;
      // first time on the line is the finish time (later ones are usually splits or pace)
      const tm = times[0];
      const t = tm ? Number(tm[1]) * 60 + Number(tm[2]) + (tm[3] ? Number(("0." + tm[3])) : 0) : null;
      const n = " " + norm(line) + " ";
      const hit = roster.find(a => n.includes(" " + norm(a.first + " " + a.last) + " ") || n.includes(" " + norm(a.last + " " + a.first) + " "))
        || roster.find(a => n.includes(" " + norm(a.last) + " ") && n.includes(" " + norm(a.first).slice(0, 3)));
      const key = (hit ? hit.id : line) + "|" + t;
      if (seen.has(key)) continue;
      seen.add(key);
      let guess = null;
      if (!hit) {
        const raw = line.split(TEAM_RE)[0].replace(/^\s*\d+[.)]?\s*/, "").replace(/\b(\d{1,2}|FR|SO|JR|SR)\s*$/i, "").trim();
        const parts = /^[^,\t]+,\s*\S+/.test(raw) ? raw.split(/,\s*/).map(x => x.trim()).reverse().join(" ").split(/\s+/) : raw.replace(/\t+/g, " ").split(/\s+/);
        guess = { first: (parts[0] || "").trim(), last: parts.slice(1).join(" ").trim() };
      }
      const g = hit ? hit.gender : raceGender;
      const ev = event !== "auto" ? event : t != null && t < (g === "boys" ? 14.5 : 17) * 60 ? "3K" : "5K";
      out.push({ a: hit ? hit.id : null, guess, t, status: t == null ? status : null, event: ev, line: line.trim().replace(/\s+/g, " ") });
    }
    other = lines.filter((l, i) => !used.has(i) && HAS_TIME.test(l)).length;
    return { rows: out, other };
  }

  function meetCounts(mid) {
    const rs = D.results.filter(r => r.m === mid);
    const by = g => rs.filter(r => athletesById[r.a] && athletesById[r.a].gender === g && (r.t != null || r.status)).length;
    return { boys: by("boys"), girls: by("girls"), total: rs.length };
  }

  function renderMeets(sub) {
    const season = D.meets.filter(m => m.season === SEASON);
    const coach = state.role === "coach";
    if (sub === "import" && !coach) { location.hash = "#meets"; return; }
    let sel = sub && sub !== "import" ? meetsById[sub] : null;
    if (!sel && sub !== "import") sel = [...season].reverse().find(m => meetCounts(m.id).total) || season[0];
    document.title = `${sub === "import" ? "Import results" : sel ? shortMeet(sel.name) : "Meets"} · GMC Cross Country`;
    const list = season.map(m => {
      const c = meetCounts(m.id);
      const on = sel && m.id === sel.id;
      return `<li><a href="#meets/${esc(m.id)}" class="${on ? "on" : ""}"${on ? ' aria-current="page"' : ""}>
        <span class="mn2">${esc(shortMeet(m.name))}${m.fast ? ' <span class="fastnote">fast course</span>' : ""}</span>
        <span class="md">${m.date ? fmtDate(m.date) : "Date not set"}</span>
        <span class="mc">${c.total ? `Boys ${c.boys} · Girls ${c.girls}` : "No results yet"}</span></a></li>`;
    }).join("");
    const main = sub === "import" ? importHTML() : meetResultsHTML(sel);
    view.innerHTML = `
      <div class="meets-page">
        <nav class="panel meet-list" aria-label="${SEASON} meets">
          <h2>${SEASON} meets</h2>
          ${coach ? `<a class="btn" href="#meets/import">${icon("upload")}Import results</a>` : ""}
          <ul>${list}</ul>
          ${coach && imports.length ? historyHTML() : ""}
        </nav>
        ${main}
      </div>`;
    if (sub === "import") wireImport();
  }

  /* ---------- the pack: how tightly the team runs together ---------- */
  // Fastest earlier mark in this event (earlier meets, past seasons, or the PR coming in).
  function priorBest(r) {
    const a = athletesById[r.a];
    const before = D.results.filter(x => x.a === r.a && x.event === r.event && x.t != null && x.m !== r.m && (meetsById[x.m].season < SEASON || meetOrder[x.m] < meetOrder[r.m])).map(x => x.t);
    if (a && a.startPR && a.startPR.event === r.event) before.push(a.startPR.t);
    return before.length ? Math.min(...before) : null;
  }

  // The event most of this team ran at the meet (5K wins a tie).
  function mainEvent(mid, g) {
    const n = ev => D.results.filter(r => r.m === mid && r.event === ev && r.t != null && athletesById[r.a] && athletesById[r.a].gender === g).length;
    return n("3K") > n("5K") ? "3K" : "5K";
  }

  function pack(mid, g, ev) {
    const rs = D.results.filter(r => r.m === mid && r.event === ev && r.t != null && athletesById[r.a] && athletesById[r.a].gender === g).sort((p, q) => p.t - q.t);
    if (!rs.length) return null;
    const top = rs.slice(0, 5).map(r => r.t);
    const full = top.length === 5;
    return { rs, n: rs.length, avg: full ? top.reduce((s, x) => s + x, 0) / 5 : null, split: full ? top[4] - top[0] : null };
  }

  // One dot per runner on a shared time axis: scorers, then the 6th and 7th runners.
  function stripHTML(rs, lo, hi, opts) {
    const pos = t => Math.max(0, Math.min(100, ((t - lo) / (hi - lo)) * 100));
    const dots = rs.slice(0, opts.limit || rs.length).map((r, i) => {
      const a = athletesById[r.a];
      return `<i class="${i < 5 ? "sc" : i < 7 ? "d67" : ""}" style="left:${pos(r.t).toFixed(2)}%" title="${i + 1}. ${esc(a.first)} ${esc(a.last)} · ${fmt(r.t)}"></i>`;
    }).reverse().join("");
    const label = rs.slice(0, 5).map(r => `${athletesById[r.a].first} ${fmt(r.t)}`).join(", ");
    return `<div class="strip" role="img" aria-label="Scoring five: ${esc(label)}">${dots}${opts.axis ? `<span class="lo">${fmtAxis(lo)}</span><span class="hi">${fmtAxis(hi)}</span>` : ""}</div>`;
  }

  function packSummaryHTML(m, g) {
    const ev = mainEvent(m.id, g);
    const p = pack(m.id, g, ev);
    if (!p) return "";
    const other = D.results.some(r => r.m === m.id && r.event !== ev && r.t != null && athletesById[r.a] && athletesById[r.a].gender === g);
    const drops = p.rs.map(r => ({ r, pb: priorBest(r) })).filter(x => x.pb != null && x.r.t < x.pb)
      .map(x => ({ a: athletesById[x.r.a], d: x.r.t - x.pb })).sort((x, y) => x.d - y.d);
    const lo = Math.floor((p.rs[0].t - 5) / 5) * 5, hi = Math.ceil((p.rs[p.n - 1].t + 5) / 5) * 5;
    const gains = drops.slice(0, 3).map(x => `<b>${esc(x.a.first)} ${esc(x.a.last)}</b> <em>${fmtDelta(x.d)}</em>`).join(" · ");
    return `<div class="pack">
      <dl class="pack-fig">
        <div><dt>Top-5 avg</dt><dd>${p.avg != null ? fmt(p.avg) : "—"}</dd></div>
        <div><dt>1–5 split</dt><dd>${p.split != null ? p.split.toFixed(1) + "s" : "—"}</dd></div>
        <div><dt>Finishers</dt><dd>${p.n}</dd></div>
        <div><dt>PRs</dt><dd>${drops.length}</dd></div>
      </dl>
      ${stripHTML(p.rs, lo, hi, { axis: true })}
      <p class="pack-note">${p.avg == null ? `Only ${p.n} ${ev} finisher${p.n === 1 ? "" : "s"}, so no team score. ` : ""}${other ? `Team figures count ${ev} runners only. ` : ""}${gains ? `Biggest PR drops: ${gains}` : "No PRs at this meet."}</p>
    </div>`;
  }

  function packTrendHTML() {
    const G = state.gender === "girls" ? "Girls" : "Boys";
    const rows = D.meets.filter(m => m.season === SEASON)
      .map(m => ({ m, p: pack(m.id, state.gender, state.event) }))
      .filter(x => x.p && x.p.avg != null);
    if (!rows.length) return "";
    const lo = Math.floor((Math.min(...rows.map(x => x.p.rs[0].t)) - 5) / 15) * 15;
    const hi = Math.ceil((Math.max(...rows.map(x => x.p.rs[Math.min(6, x.p.n - 1)].t)) + 5) / 15) * 15;
    const tightest = rows.reduce((p, q) => (q.p.split < p.p.split ? q : p));
    const li = rows.map(({ m, p }) => `<li class="pt-row${m === tightest.m ? " best" : ""}">
        <span class="pt-name"><a href="#meets/${esc(m.id)}">${esc(shortMeet(m.name))}</a>${m.fast ? ' <span class="fastnote">fast course</span>' : ""}<small>${m.date ? fmtDate(m.date) + " · " : ""}${p.n} ran</small></span>
        ${stripHTML(p.rs, lo, hi, { limit: 7 })}
        <span class="pt-num">${fmt(p.avg)}</span>
        <span class="pt-num">${p.split.toFixed(1)}s</span>
      </li>`).join("");
    return `<section class="panel pack-trend" aria-labelledby="pt-title">
      <h2 id="pt-title">${G} ${state.event} pack by meet</h2>
      <p>Each row is one meet: dark dots are the scoring five, light dots the 6th and 7th runners. A shorter spread means a tighter pack. Tightest so far: ${esc(shortMeet(tightest.m.name))} (${tightest.p.split.toFixed(1)}s). Meets with fewer than five ${state.event} finishers are left out.</p>
      <div class="pt-row pt-head" aria-hidden="true"><span>Meet</span><span class="pt-axis"><span>${fmtAxis(lo)}</span><span>${fmtAxis(hi)}</span></span><span class="pt-num">Top-5 avg</span><span class="pt-num">1–5 split</span></div>
      <ol class="pt-list">${li}</ol>
    </section>`;
  }

  function meetResultsHTML(m) {
    if (!m) return `<section class="panel"><p>No meets yet.</p></section>`;
    const prior0 = D.meets.find(x => x.season === SEASON - 1 && x.name === m.name);
    const prior = prior0 && D.results.some(r => r.m === prior0.id && r.t != null) ? prior0 : null;
    const board = g => {
      const rs = D.results.filter(r => r.m === m.id && athletesById[r.a] && athletesById[r.a].gender === g)
        .sort((p, q) => (p.t == null) - (q.t == null) || p.event.localeCompare(q.event) * -1 || (p.t || 0) - (q.t || 0));
      if (!rs.length) return "";
      let place = 0;
      const rows = rs.map(r => {
        const a = athletesById[r.a];
        const before = D.results.filter(x => x.a === r.a && x.event === r.event && x.t != null && x.m !== r.m && (meetsById[x.m].season < SEASON || meetOrder[x.m] < meetOrder[r.m])).map(x => x.t);
        if (a.startPR && a.startPR.event === r.event) before.push(a.startPR.t);
        const pr = r.t != null && before.length && r.t < Math.min(...before);
        const p = prior && D.results.find(x => x.a === r.a && x.m === prior.id && x.event === r.event);
        const d = r.t != null && p && p.t != null ? r.t - p.t : null;
        if (r.t != null) place++;
        return `<li><a class="plate now mplate" href="#athletes/${esc(a.id)}">
          <span class="rk">${r.t != null ? place : "–"}</span>
          <span class="nm">${esc(a.first)} ${esc(a.last)}</span>
          <span class="gy">${gy(a.grad)}</span>
          <span class="tm">${r.t != null ? fmt(r.t) : esc(r.status)}${r.event === "3K" ? '<small class="ev">3K</small>' : ""}</span>
          <span class="mx2">${pr ? '<b class="prb">PR</b>' : ""}${d != null ? `<em class="${d < 0 ? "up" : "dn"}">${fmtDelta(d)}</em>` : ""}</span>
        </a></li>`;
      }).join("");
      return `<h3 class="gh">${g === "girls" ? "Girls" : "Boys"} · ${rs.length} runner${rs.length === 1 ? "" : "s"}</h3>${packSummaryHTML(m, g)}<ol class="stack">${rows}</ol>`;
    };
    const body = board("girls") + board("boys");
    return `<section class="board meet-board" aria-labelledby="meet-title">
      <div class="board-head"><h1 id="meet-title">${esc(shortMeet(m.name))}</h1><p>${m.date ? fmtDate(m.date) : "Date not set"}${m.fast ? " · fast course" : ""}${prior ? ` · green and red compare with ${SEASON - 1}` : ""}</p></div>
      ${body || `<div class="empty"><b>No results yet</b>Nothing has been entered for this meet.${state.role === "coach" ? `<br><a class="btn ghost on-navy" href="#meets/import" data-import-for="${esc(m.id)}">Import results for this meet</a>` : ""}</div>`}
    </section>`;
  }

  function historyHTML() {
    const li = [...imports].reverse().map(imp => `<li><span><b>${esc(shortMeet(imp.meet.name))}</b> · ${imp.rows.length} result${imp.rows.length === 1 ? "" : "s"}<br><small>Imported ${fmtDate(imp.at.slice(0, 10))}</small></span>
      <button type="button" class="small-engrave" data-undo-import="${esc(imp.id)}">Remove</button></li>`).join("");
    return `<div class="imp-history"><h3>Imports</h3><ul>${li}</ul></div>`;
  }

  let importDraft = { meet: "", newName: "", newDate: "", newFast: false, gender: "auto", event: "5K", text: "", parsed: null };
  function importHTML() {
    const season = D.meets.filter(m => m.season === SEASON);
    const d = importDraft;
    const opts = season.map(m => `<option value="${esc(m.id)}"${d.meet === m.id ? " selected" : ""}>${esc(shortMeet(m.name))}${m.date ? " · " + fmtDate(m.date) : ""}${meetCounts(m.id).total ? "" : " · no results yet"}</option>`).join("");
    return `<section class="panel importer" aria-labelledby="imp-title">
      <h1 id="imp-title">Import results from MileSplit</h1>
      <p class="lead">Open the race's results on MileSplit (or Athletic.net), select the whole results table, copy it, and paste it below. Only GMC runners are kept; nothing is saved until you check the preview.</p>
      <div class="imp-grid">
        <div class="field"><label for="i-meet">Meet</label>
          <select id="i-meet"><option value="">Choose a meet…</option>${opts}<option value="new"${d.meet === "new" ? " selected" : ""}>+ A meet that isn't listed</option></select></div>
        <div class="field"><label for="i-gender">Race</label>
          <select id="i-gender"><option value="auto"${d.gender === "auto" ? " selected" : ""}>Boys and girls (match by name)</option><option value="girls"${d.gender === "girls" ? " selected" : ""}>Girls race</option><option value="boys"${d.gender === "boys" ? " selected" : ""}>Boys race</option></select></div>
        <div class="field"><label for="i-event">Distance</label>
          <select id="i-event"><option value="5K"${d.event === "5K" ? " selected" : ""}>5000m</option><option value="3K"${d.event === "3K" ? " selected" : ""}>3000m</option><option value="auto"${d.event === "auto" ? " selected" : ""}>Guess from the times</option></select></div>
      </div>
      ${d.meet && d.meet !== "new" && !meetsById[d.meet].date ? `<div class="imp-new"><div class="field"><label for="i-setdate">Meet date (missing)</label><input id="i-setdate" type="date" value="${esc(d.setDate || "")}"></div></div>` : ""}
      <div class="imp-new" ${d.meet === "new" ? "" : "hidden"}>
        <div class="field"><label for="i-name">Meet name</label><input id="i-name" value="${esc(d.newName)}" placeholder="e.g. SCHSL State Championships"></div>
        <div class="field"><label for="i-date">Date</label><input id="i-date" type="date" value="${esc(d.newDate)}"></div>
        <label class="check"><input type="checkbox" id="i-fast"${d.newFast ? " checked" : ""}> Fast course (like Starlight)</label>
      </div>
      <div class="field area"><label for="i-text">Pasted results</label>
        <textarea id="i-text" rows="9" placeholder="Paste the results table here">${esc(d.text)}</textarea></div>
      <div class="imp-actions"><button type="button" class="btn" data-parse>Check results</button></div>
      <div id="imp-preview">${d.parsed ? previewHTML() : ""}</div>
    </section>`;
  }

  function previewHTML() {
    const { rows, other } = importDraft.parsed;
    const err = importError();
    if (!rows.length) return `<div class="imp-msg">${icon("x")}<span><b>No GMC runners found.</b> Check that the paste includes the school column (“Greer Middle College”). ${other ? `${other} rows from other schools were skipped.` : ""}</span></div>`;
    const mid = importDraft.meet;
    const li = rows.map((r, i) => {
      const a = r.a && athletesById[r.a];
      const existing = a && mid && mid !== "new" && D.results.find(x => x.a === r.a && x.m === mid && x.event === r.event);
      const who = a ? `${esc(a.first)} ${esc(a.last)} <small>${gy(a.grad)}</small>`
        : `<label class="check"><input type="checkbox" data-addnew="${i}"${r.add ? " checked" : ""}> Add <b>${esc((r.guess.first + " " + r.guess.last).trim() || "unknown")}</b> as a new runner</label>`;
      const note = !a ? "Not on the roster" : existing ? (existing.t === r.t ? "Already entered" : `Replaces ${existing.t != null ? fmt(existing.t) : existing.status}`) : "New result";
      return `<tr class="${a ? "" : "unmatched"}"><td>${who}</td><td class="t">${r.t != null ? fmt(r.t) : esc(r.status)}</td>
        <td><select data-ev="${i}" aria-label="Distance"><option${r.event === "5K" ? " selected" : ""}>5K</option><option${r.event === "3K" ? " selected" : ""}>3K</option></select></td>
        <td class="muted">${note}</td><td><button type="button" class="linkish x" data-drop="${i}" aria-label="Skip this row">Skip</button></td></tr>`;
    }).join("");
    const keep = rows.filter(r => r.a || r.add).length;
    return `<h2>Preview · ${rows.length} GMC row${rows.length === 1 ? "" : "s"}</h2>
      <p class="muted">${other} rows from other schools were skipped. Check names and times, then save.</p>
      <div class="table-scroll"><table class="meets prev"><thead><tr><th>Runner</th><th>Time</th><th>Distance</th><th>What happens</th><th></th></tr></thead><tbody>${li}</tbody></table></div>
      ${err ? `<div class="imp-msg">${icon("x")}<span>${err}</span></div>` : ""}
      <div class="imp-actions"><button type="button" class="btn" data-save-import${err || !keep ? " disabled" : ""}>Save ${keep} result${keep === 1 ? "" : "s"}</button>
      <button type="button" class="btn ghost" data-cancel-import>Start over</button></div>`;
  }

  function importError() {
    const d = importDraft;
    if (!d.meet) return "Choose which meet these results are from.";
    if (d.meet === "new" && !d.newName.trim()) return "Give the new meet a name.";
    if (d.meet === "new" && !d.newDate) return "Give the new meet a date.";
    const unmatched = d.parsed.rows.filter(r => !r.a && r.add);
    if (unmatched.length && d.gender === "auto") return "To add new runners, set Race to Girls or Boys so the app knows their team.";
    return "";
  }

  function syncImport() {
    const v = id => document.getElementById(id);
    if (!v("i-meet")) return;
    importDraft.meet = v("i-meet").value; importDraft.gender = v("i-gender").value; importDraft.event = v("i-event").value;
    importDraft.text = v("i-text").value;
    importDraft.setDate = v("i-setdate") ? v("i-setdate").value : "";
    if (v("i-name")) { importDraft.newName = v("i-name").value; importDraft.newDate = v("i-date").value; importDraft.newFast = v("i-fast").checked; }
  }
  function wireImport() {
    const sync = syncImport;
    view.querySelector(".importer").addEventListener("change", e => {
      sync();
      if (e.target.dataset.ev != null) importDraft.parsed.rows[Number(e.target.dataset.ev)].event = e.target.value;
      if (e.target.dataset.addnew != null) importDraft.parsed.rows[Number(e.target.dataset.addnew)].add = e.target.checked;
      if (["i-gender", "i-event"].includes(e.target.id) && importDraft.parsed) importDraft.parsed = parseResults(importDraft.text, importDraft.gender, importDraft.event);
      render();
    });
    view.querySelector(".importer").addEventListener("input", e => { if (["i-text", "i-name"].includes(e.target.id)) sync(); });
  }

  function saveImport() {
    const d = importDraft;
    const at = new Date().toISOString();
    let meet;
    if (d.meet === "new") {
      const yr = Number(d.newDate.slice(0, 4)) || SEASON;
      meet = { id: "imp-" + Date.now().toString(36), name: d.newName.trim(), date: d.newDate, season: yr, fast: d.newFast, isNew: true };
    } else {
      const m = meetsById[d.meet];
      meet = { id: m.id, name: m.name, date: m.date || d.setDate || null, season: m.season, fast: m.fast, isNew: false, setDate: !m.date && d.setDate ? d.setDate : null };
    }
    const g = d.gender;
    const rows = d.parsed.rows.filter(r => r.a || r.add).map(r => {
      if (r.a) return { a: r.a, t: r.t, status: r.status, event: r.event };
      const id = slugId(r.guess.first, r.guess.last) || "runner" + Date.now();
      return { newAthlete: { id, first: r.guess.first, last: r.guess.last, gender: g, grad: null }, t: r.t, status: r.status, event: r.event };
    });
    imports = imports.concat([{ id: "i" + Date.now().toString(36), at, meet, rows }]);
    Store.write("imports", imports);
    rebuild();
    importDraft = { meet: "", newName: "", newDate: "", newFast: false, gender: "auto", event: "5K", text: "", parsed: null };
    location.hash = "#meets/" + meet.id;
    toast(`${rows.length} result${rows.length === 1 ? "" : "s"} saved to ${shortMeet(meet.name)}. New PRs now wait on Records to be engraved.`);
  }

  function queueHTML(pending) {
    if (!pending.length) {
      return `<section class="panel"><h2>Waiting to engrave</h2>
        <p class="done">${icon("check")}<span>Every ${SEASON} mark that would place is already on the plaque.</span></p></section>`;
    }
    const LIMIT = 5;
    const shown = state.queueAll ? pending : pending.slice(0, LIMIT);
    const more = pending.length > LIMIT
      ? `<button type="button" class="linkish" data-queue-toggle>${state.queueAll ? "Show fewer" : `Show all ${pending.length}`}</button>` : "";
    const li = shown.map(p => `<li>
      <span class="who">${esc(p.name)} <small>· ${esc(shortMeet(p.meet))}${p.fast ? " (fast)" : ""}</small></span>
      <span class="go"><span class="would">#${p.would}</span><button type="button" class="small-engrave" data-engrave="${esc(p.athlete)}" aria-label="Engrave ${esc(p.name)} ${fmt(p.t)}">Engrave</button></span>
      <span><span class="tm">${fmt(p.t)}</span> <span class="from">${p.from ? `from #${p.from.rank} · ${fmt(p.from.t)}` : "new to the list"}</span></span>
    </li>`).join("");
    return `<section class="panel" aria-labelledby="q-title"><h2 id="q-title">Waiting to engrave</h2>
      <p>${SEASON} marks faster than the athlete's spot on the plaque. Team view only shows them once they're engraved.</p>
      <ul class="queue">${li}</ul>${more}
      <button type="button" class="btn" data-engrave-all>${icon("cut")}Engrave all ${pending.length}</button></section>`;
  }

  function onListHTML(official) {
    const mine = official.filter(m => isCurrent(m)).slice(0, 12);
    const li = mine.map(m => `<li><span class="r">#${m.rank}</span><button type="button" data-goto="${esc((m.athlete || m.name) + "|" + m.t)}">${esc(m.name)}</button><span class="t">${fmt(m.t)}</span></li>`).join("");
    return `<section class="panel"><h2>Current runners on the list</h2>
      <p>${official.filter(m => isCurrent(m)).length} of today's GMC runners have a mark on this plaque.</p>
      <ul class="onlist">${li || '<li><span></span><span class="muted">None yet</span><span></span></li>'}</ul></section>`;
  }

  function railHTML(official, pending) {
    const yrs = official.map(m => yearOf(m.date)).filter(Boolean);
    if (!yrs.length && !pending.length) return "";
    const lo = Math.min(...yrs, SEASON), hi = Math.max(...yrs, SEASON);
    const counts = [];
    for (let y = lo; y <= hi; y++) {
      const ms = official.filter(m => yearOf(m.date) === y);
      counts.push({ y, past: ms.filter(m => !isCurrent(m)).length, now: ms.filter(m => isCurrent(m)).length, pend: pending.filter(p => yearOf(p.date) === y).length });
    }
    const max = Math.max(...counts.map(c => c.past + c.now + c.pend), 1);
    const bars = counts.map(c => {
      const total = c.past + c.now + c.pend;
      const h = n => `${(n / max) * 100}%`;
      return `<button type="button" data-year="${c.y}" aria-pressed="${state.year === c.y}" aria-label="${c.y}: ${total} marks" title="${c.y}: ${c.past + c.now} marks${c.pend ? `, ${c.pend} waiting` : ""}">
        ${c.past ? `<span class="seg-past" style="height:${h(c.past)}"></span>` : ""}${c.now ? `<span class="seg-now" style="height:${h(c.now)}"></span>` : ""}${c.pend ? `<span class="seg-pend" style="height:${h(c.pend)}"></span>` : ""}</button>`;
    }).join("");
    return `<section class="panel" aria-labelledby="rail-title"><h2 id="rail-title">The whole plaque</h2>
      <p>Marks by the year they were run. Tap a year to show only it.</p>
      <div class="rail">${bars}</div>
      <div class="rail-axis"><span>${lo}</span><span>${Math.round((lo + hi) / 2)}</span><span>${hi}</span></div>
      <div class="legend"><span><i style="background:var(--light)"></i>Past runners</span><span><i style="background:var(--royal)"></i>Current team</span>${state.role === "coach" ? '<span><i class="seg-pend"></i>Waiting</span>' : ""}</div></section>`;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    const imf = e.target.closest("[data-import-for]");
    if (imf) importDraft.meet = imf.dataset.importFor;
    const t = e.target.closest("button, [data-key], [data-pick]");
    if (!t) return;
    if (t.dataset.role) { state.role = t.dataset.role; state.open = null; document.querySelector(".toast").hidden = true; savePrefs(); return render(); }
    if ("parse" in t.dataset) {
      syncImport();
      importDraft.parsed = parseResults(importDraft.text, importDraft.gender, importDraft.event);
      render();
      const p = document.getElementById("imp-preview"); p && p.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    if (t.dataset.drop != null) { importDraft.parsed.rows.splice(Number(t.dataset.drop), 1); return render(); }
    if ("saveImport" in t.dataset) { syncImport(); if (!importError()) saveImport(); else render(); return; }
    if ("cancelImport" in t.dataset) { importDraft = { meet: "", newName: "", newDate: "", newFast: false, gender: "auto", event: "5K", text: "", parsed: null }; return render(); }
    if (t.dataset.undoImport) {
      const gone = imports.find(x => x.id === t.dataset.undoImport);
      imports = imports.filter(x => x.id !== t.dataset.undoImport);
      Store.write("imports", imports); rebuild(); render();
      toast(`Removed the ${shortMeet(gone.meet.name)} import.`, () => { imports = imports.concat([gone]); Store.write("imports", imports); rebuild(); render(); });
      return;
    }
    if ("rosterToggle" in t.dataset) { state.rosterAll = !state.rosterAll; return render(); }
    if (t.dataset.pick) { pick(t.dataset.pick, false); return; }
    if (t.dataset.event) { state.event = t.dataset.event; state.open = null; savePrefs(); return render(); }
    if (t.dataset.gender) {
      state.gender = t.dataset.gender; state.open = null; savePrefs();
      if (location.hash.startsWith("#athletes/")) { location.hash = "#athletes"; return; }
      return render();
    }
    if (t.dataset.year) { const y = Number(t.dataset.year); state.year = state.year === y ? null : y; return render(); }
    if ("queueToggle" in t.dataset) { state.queueAll = !state.queueAll; return render(); }
    if ("yearClear" in t.dataset) { state.year = null; return render(); }
    if ("clear" in t.dataset) { state.year = null; state.era = "all"; state.q = ""; savePrefs(); return render(); }
    if (t.dataset.goto) { state.open = t.dataset.goto; render(); const el = document.querySelector(`[data-key="${CSS.escape(t.dataset.goto)}"]`); if (el) { el.scrollIntoView({ block: "center" }); el.focus(); } return; }
    if (t.dataset.engrave || "engraveAll" in t.dataset) {
      const pending = pendingMarks(officialMarks());
      const list = t.dataset.engrave ? pending.filter(p => p.athlete === t.dataset.engrave) : pending;
      if (list.length) engrave(list);
      return;
    }
    if (t.dataset.key) { state.open = state.open === t.dataset.key ? null : t.dataset.key; const k = state.open; render(); if (k) { const el = document.querySelector(`[data-key="${CSS.escape(k)}"]`); el && el.focus({ preventScroll: true }); } }
  });
  function pick(id, viaKey) {
    state.sel = id;
    render();
    const el = document.querySelector(`[data-pick="${CSS.escape(id)}"]`);
    if (el) el.focus({ preventScroll: !viaKey });
    if (!viaKey && matchMedia("(max-width: 760px)").matches) {
      const card = document.querySelector(".runner");
      card && card.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { const h = document.querySelector(".chart"); if (h && chartRow) drawChart(h, chartRow); }, 120);
  });
  document.addEventListener("keydown", e => {
    if (e.target.matches("[data-pick]") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const all = [...document.querySelectorAll("[data-pick]")];
      const i = all.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1);
      if (all[i]) pick(all[i].dataset.pick, true);
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".plate[data-key], [data-pick]")) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener("change", e => {
    if (e.target.id === "f-event") { state.event = e.target.value; state.open = null; }
    else if (e.target.id === "a-pick") { location.hash = "#athletes/" + e.target.value; return; }
    else if (e.target.id === "s-rank") { state.rankBy = e.target.value; }
    else if (e.target.id === "s-gain") { state.gainFrom = e.target.value; }
    else if (e.target.id === "f-era") { state.era = e.target.value; state.year = null; }
    else if (e.target.id === "f-fast") { state.fast = e.target.checked; }
    else return;
    savePrefs(); render();
  });
  document.addEventListener("input", e => {
    if (e.target.id !== "f-q" && e.target.id !== "a-q") return;
    const id = e.target.id;
    if (id === "f-q") state.q = e.target.value; else state.aq = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const inp = document.getElementById(id); inp.focus(); inp.setSelectionRange(pos, pos);
  });
  window.addEventListener("hashchange", render);
  render();
})();
