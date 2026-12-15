const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog"),
  icon = (n) => `<i data-lucide="${n}"></i>`,
  icons = () => lucide.createIcons(),
  ids = Object.keys(P),
  schools = Object.keys(T).sort((a, b) => T[a][0].localeCompare(T[b][0])),
  pages = [
    "My Roster",
    "All Teams",
    "Transfer Portal",
    "Compare",
    "Depth Chart",
  ],
  cols = [
    "Team",
    "Player",
    "#",
    "Pos",
    "Class",
    "HT",
    "WT",
    "Hometown",
    "GP",
    "MPG",
    "PPG",
    "RPG",
    "APG",
    "SPG",
    "BPG",
    "TO",
    "FG%",
    "FT%",
    "3P%",
  ];
let db = JSON.parse(localStorage.portalGM || "{}"),
  team = db.team || "150",
  s,
  page = 0,
  q = "",
  filter = "",
  school = "",
  sort = 10,
  dir = -1,
  limit = 60,
  detail = false;
const original = () => ids.filter((id) => P[id][0] == team),
  save = () => {
    db.team = team;
    localStorage.portalGM = JSON.stringify(db);
  },
  logo = (i) =>
    `<img src="img/${i}.png" onerror="this.style.visibility='hidden'">`,
  face = (i) =>
    `<img loading=lazy class=face src="${P[i][0] == "150" ? "img/" : "https://a.espncdn.com/i/headshots/mens-college-basketball/players/full/"}${i}.png" onerror="this.onerror=null;this.src='img/${P[i][0]}.png'">`;
function go(n, t = team) {
  picked = null;
  criteria = {};
  page = n;
  team = t;
  s = db[t] ??= { roster: original(), saved: [] };
  q = filter = school = "";
  sort = n == 2 ? 19 : 10;
  dir = -1;
  limit = 60;
  detail = false;
  modal.close();
  render();
  scrollTo(0, 0);
}
function render() {
  save();
  $("header").innerHTML =
    `<div><button class=bare onclick="go(0)"><svg style="width:34px;height:34px" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#ff792f"/><g transform="rotate(35 20 20)" fill="none" stroke="#101928" stroke-width="2.3"><path d="M20 0V40M0 20H40M6 5Q24 20 6 35M34 5Q16 20 34 35"/></g></svg><strong>PORTAL<em>GM</em></strong></button><nav>${pages.map((n, i) => `<button class="${page == i ? "active" : ""}" onclick="go(${i})">${icon(["users", "layout-grid", "arrow-left-right", "columns-2", "network"][i])}${n}</button>`).join("")}</nav><div class="row push">${icon("calendar-days")}<small>${s.sim ? "2027–28" : "2026–27"}</small></div><button class=bare aria-label="Help" onclick="help()">${icon("circle-help")}</button></div>`;
  let r = s.roster,
    t = T[team],
    sim = s.sim;
  let heights = r.map((i) => P[i][5]?.match(/\d+/g)).filter(Boolean),
    h = Math.round(
      heights.reduce((a, b) => a + 12 * b[0] + Number(b[1] || 0), 0) /
        heights.length,
    );
  let cards = [
    ["Roster Size", r.length, "users", "#eaf1ff", "#316de3"],
    [
      "Avg. Height",
      h ? Math.floor(h / 12) + "′ " + (h % 12) + "″" : "—",
      "ruler",
      "#f1ebff",
      "#8650da",
    ],
    [
      sim ? "Transfers In" : "Returning",
      sim
        ? r.filter((i) => P[i][0] != team).length
        : r.filter((i) => P[i][4] != "SR").length,
      "user-check",
      "#dff8ef",
      "#0a996d",
    ],
    [
      sim ? "Departures" : "Graduating",
      sim
        ? original().filter((i) => !r.includes(i)).length
        : r.filter((i) => P[i][4] == "SR").length,
      "graduation-cap",
      "#fff0e5",
      "#ec6a20",
    ],
  ];
  main.innerHTML =
    (page == 1
      ? ""
      : `<div class=hero style="--team:#${team == "150" ? "1348ab" : t[2]}">${logo(team)}<div><div class=eyebrow>${sim ? "Simulated roster" : "My team"}</div><div class=row><h1>${t[0]}</h1><button class=bare aria-label="Switch team" onclick="go(1)">${icon("chevron-down")}</button></div><div style="margin-top:8px"><small>${t[1]} &nbsp; • &nbsp; NCAA Division I &nbsp; • &nbsp; ${sim ? "2027–28" : "2026–27"}</small></div></div><button class="primary push" onclick="${!sim ? "simulate()" : page == 2 ? "go(0)" : "go(2)"}">${icon(!sim ? "fast-forward" : page == 2 ? "users" : "user-plus")} ${!sim ? "Sim to Next Year" : page == 2 ? "View Roster" : "Add Players"}</button></div>`) +
    (page == 0
      ? `<div class=grid>${cards.map(([a, b, c, d, e]) => `<div class=card><span class=tile style="--bg:${d};--fg:${e}">${icon(c)}</span><div><small>${a}</small><div class=number>${b}</div></div></div>`).join("")}</div>${sim ? `<div class="row wrap sections"><button onclick="reset()">Reset season</button><button onclick="departed()">Departures</button><button class=push onclick="snapshot()">${icon("save")} Save roster</button></div>` : ""}`
      : "") +
    (page == 4
      ? chart()
      : page == 3
        ? comparison()
        : `<section class=sections><div class=tools><h2>${page ? pages[page] : "Team Roster"} <span class=count id=count></span></h2><label class=push>${icon("search")}<input placeholder="Search ${page == 1 ? "teams" : "players"}..." oninput="q=this.value.toLowerCase();limit=60;rows()"></label>${
            page == 2
              ? `<select aria-label="School" style="max-width:170px" onchange="school=this.value;limit=60;rows()"><option value="">All teams</option>${schools
                  .filter((i) => i != team)
                  .map((i) => `<option value="${i}">${T[i][0]}</option>`)
                  .join("")}</select>`
              : ""
          }<select aria-label="Filter" onchange="filter=this.value;limit=60;rows()"><option value="">All ${page == 1 ? "Conferences" : "Positions"}</option>${(page == 1 ? [...new Set(schools.map((i) => T[i][1]))].sort() : ["G", "F", "C"]).map((x) => `<option>${x}</option>`).join("")}</select>${page == 1 ? "" : `<button onclick="detail=!detail;this.lastChild.textContent=detail?' Basic stats':' More stats';rows()">${icon("sliders-horizontal")} More stats</button>`}</div>${page == 2 ? '<p style="margin:0 22px 18px">Hypothetical candidates from other schools. Listed seniors are excluded. ' + (sim ? "" : "Sim to next year to add players.") + "</p>" : ""}${page == 2 ? advanced() : ""}<div id=results></div></section>`) +
    `<footer>Men’s Division I basketball &nbsp; • &nbsp; ESPN roster and statistics snapshot, Dec 14, 2026<br>All stats reflect 2026–27. A dash means data is unavailable.</footer>`;
  if (page < 3) rows();
  icons();
}
function value(i, k) {
  let a = P[i];
  if (k == 19) return scores[i]?.ovr;
  if (k == 0) return T[a[0]][3];
  if (k == 4 && s.sim) return { FR: "SO", SO: "JR", JR: "SR", SR: "SR" }[a[k]];
  return a[k];
}
function rows() {
  let teams = page == 1,
    arr = (
      teams
        ? schools
        : page == 2
          ? ids.filter(
              (i) =>
                matches(i) &&
                P[i][0] != team &&
                P[i][4] != "SR" &&
                (!school || P[i][0] == school),
            )
          : s.roster
    ).filter((i) =>
      teams
        ? T[i][0].toLowerCase().includes(q) && (!filter || T[i][1] == filter)
        : P[i][1].toLowerCase().includes(q) &&
          (!filter || P[i][3]?.includes(filter)),
    );
  $("#count").textContent = arr.length;
  let c = [
    1,
    19,
    ...(page == 2 ? [0] : []),
    3,
    4,
    5,
    6,
    8,
    9,
    10,
    11,
    12,
    ...(detail ? [13, 14, 15] : []),
    16,
    18,
    ...(detail ? [17, 7] : []),
  ];
  $("#results").innerHTML = !arr.length
    ? '<p style="padding:20px">No matches found.</p>'
    : teams
      ? `<div class=grid>${arr.map((i) => `<button class=team onclick="go(0,'${i}')">${logo(i)}<div>${T[i][0]}<small>${T[i][1]}</small></div></button>`).join("")}</div>`
      : `<div class=scroll><table><thead><tr>${c.map((k) => `<th class="${k == sort ? "sorted" : ""}" onclick="dir=sort==${k}?-dir:${k}<8?1:-1;sort=${k};rows()">${k == 19 ? "OVR" : cols[k].toUpperCase()} ${k == sort ? (dir < 0 ? "↓" : "↑") : ""}</th>`).join("")}<th></th></tr></thead><tbody>${[
          ...arr,
        ]
          .sort((a, b) => {
            let x = value(a, sort),
              y = value(b, sort);
            return x == null
              ? 1
              : y == null
                ? -1
                : sort >= 8
                  ? dir * (x - y)
                  : dir *
                    String(x).localeCompare(String(y), "en", { numeric: true });
          })
          .slice(0, limit)
          .map(
            (i) =>
              `<tr onclick="profile('${i}')">${c.map((k) => `<td class="${sort == k ? "sorted" : ""}">${k == 1 ? `<div class=player>${face(i)}${P[i][1]} <span class=jersey>${P[i][2] ? "#" + P[i][2] : ""}</span></div>` : k == 19 ? badge(i) : k == 3 ? `<span class="pos ${P[i][3]}">${P[i][3] || "—"}</span>` : (value(i, k) ?? "—")}</td>`).join("")}<td>${s.sim ? `<button style="padding:7px" onclick="event.stopPropagation();toggle('${i}')">${s.roster.includes(i) ? "Drop" : "+ Add"}</button>` : icon("chevron-right")}</td></tr>`,
          )
          .join(
            "",
          )}</tbody></table></div>${arr.length > limit ? '<button style="margin:15px auto" onclick="limit+=60;rows()">Show more</button>' : ""}`;
  icons();
}
function pop(title, body) {
  modal.innerHTML = `<div class=row><h2>${title}</h2><button class="bare push" aria-label="Close" onclick="modal.close()">${icon("x")}</button></div>${body}`;
  icons();
  modal.showModal();
}
function help() {
  pop(
    "How to play",
    "<p>Choose your program in All Teams. Each team has its own simulation, stored in this browser.</p><p>Sim to Next Year advances one season. Review graduating seniors and adjust the list for eligibility exceptions. Unknown classes return by default.</p><p>Drop players, restore departures, and add hypothetical transfers from other schools. Save different rosters to compare their production. Click a player for individual stats.</p>",
  );
}
function profile(i) {
  pop(
    P[i][1],
    `<p>${T[P[i][0]][0]} • 2026–27</p>${ratings(i)}<div class=stats>${cols.map((c, k) => (k < 2 ? "" : `<div><small>${c}</small>${P[i][k] ?? "—"}</div>`)).join("")}</div>${s.sim ? `<button class=primary onclick="toggle('${i}')">${s.roster.includes(i) ? "Drop player" : "Add to roster"}</button>` : ""}`,
  );
}
function simulate() {
  pop(
    "Sim to 2027–28",
    `<p>Checked players will graduate. Seniors are selected by default. Adjust for eligibility exceptions before advancing.</p><div class=list>${original()
      .map(
        (i) =>
          `<label><input type=checkbox value="${i}" ${P[i][4] == "SR" ? "checked" : ""}>${P[i][1]} <b class=push>${P[i][4] || "Unknown"}</b></label>`,
      )
      .join(
        "",
      )}</div><button class=primary onclick="advance()">Advance season</button>`,
  );
}
function advance() {
  s.roster = Array.from(
    modal.querySelectorAll("input:not(:checked)"),
    (e) => e.value,
  );
  s.sim = true;
  if (s.depth) syncDepth();
  go(0);
}
function toggle(i) {
  let a = s.roster;
  if (a.includes(i)) a.splice(a.indexOf(i), 1);
  else a.push(i);
  if (s.depth) syncDepth();
  modal.close();
  if (page == 2) {
    save();
    rows();
  } else render();
}
function departed() {
  pop(
    "Departures",
    "<div class=list>" +
      original()
        .filter((i) => !s.roster.includes(i))
        .map(
          (i) =>
            `<p class=row>${P[i][1]}<button class=push onclick="toggle('${i}')">Restore</button></p>`,
        )
        .join("") +
      "</div>",
  );
}
function reset() {
  pop(
    "Reset season?",
    `<p>Restore the original roster and keep saved comparisons.</p><button class=primary onclick="delete s.depth;s.sim=false;s.roster=original();go(0)">Reset season</button>`,
  );
}
function snapshot() {
  s.saved.push([...s.roster]);
  go(3);
}
function comparison() {
  let sets = [original(), s.roster, ...s.saved];
  return `<section><div class=tools><h2>Compare rosters</h2><button class=push onclick="snapshot()">Save current roster</button></div><p style="margin:0 22px 20px">Sums of individual 2026–27 per-game averages. These totals do not predict team performance. Players without stats are excluded from totals.</p><div class=scroll><table><thead><tr><th>ROSTER</th><th>PLAYERS</th><th>WITH STATS</th><th>PPG</th><th>RPG</th><th>APG</th><th>SPG</th><th>BPG</th><th></th></tr></thead><tbody>${sets.map((r, j) => `<tr onclick="lineup(${j})"><td>${["Original", "Current"][j] || "Saved " + (j - 1)}</td><td>${r.length}</td><td>${r.filter((i) => P[i][8]).length}</td>${[10, 11, 12, 13, 14].map((k) => `<td>${r.reduce((a, i) => a + (+P[i][k] || 0), 0).toFixed(1)}</td>`).join("")}<td>${j > 1 ? `<button onclick="event.stopPropagation();s.saved.splice(${j - 2},1);render()">Delete</button>` : "View"}</td></tr>`).join("")}</tbody></table></div></section>`;
}
function lineup(j) {
  pop(
    "Roster details",
    `<div class=list>${[original(), s.roster, ...s.saved][j].map((i) => `<p class=player>${face(i)}${P[i][1]}<small class=push>${P[i][10] || "—"} PPG</small></p>`).join("")}</div>`,
  );
}
const scores = {};
const grade = (x) => Math.max(60, Math.min(99, Math.round(x)));
for (const id of ids) {
  const [gp, min, pts, reb, ast, stl, blk, to, fg] = P[id].slice(8).map(Number);
  if (!gp || !min) continue;
  const trust = Math.min(1, Math.sqrt(gp / 8));
  const off = grade(
    60 +
      trust *
        (pts * 1.24 +
          ast * 2 -
          to +
          min * 0.23 +
          Math.min(4, Math.max(-4, (fg - 44) * 0.2))),
  );
  const def = grade(60 + trust * (reb * 1.65 + stl * 6 + blk * 5 + min * 0.33));
  const ovr = grade(off * 0.65 + def * 0.35);
  scores[id] = {
    ovr,
    off,
    def,
    potential: grade(ovr + ({ FR: 7, SO: 5, JR: 3, SR: 0 }[P[id][4]] || 0)),
  };
}
function badge(i) {
  let v = scores[i]?.ovr;
  return `<b class="grade ${v >= 85 ? "elite" : v >= 75 ? "good" : ""}">${v ?? "—"}</b>`;
}
function ratings(i) {
  const r = scores[i];
  return r
    ? `<div class=metrics>${["Overall", "Offense", "Defense", "Potential"].map((n, k) => `<div>${n}<strong>${Object.values(r)[k]}</strong></div>`).join("")}</div>
 <details><summary>How ratings work</summary><p>PortalGM estimates on a 60–99 scale. Overall weights offense 65% and defense 35%. Offense uses scoring, assists, turnovers, minutes and FG%. Defense uses rebounds, steals, blocks and minutes. Fewer than eight games reduces both scores. Potential adds 7, 5 or 3 points for freshmen, sophomores or juniors. Ratings use the original class and do not adjust for schedule strength.</p></details>`
    : "<p>Unrated • No recorded playing time.</p>";
}
let criteria = {},
  picked = null;
const height = (i) => {
  let h = P[i][5]?.match(/\d+/g);
  return h ? 12 * h[0] + Number(h[1] || 0) : undefined;
};
function advanced() {
  return `<details class=advanced open><summary>Advanced filters <span id=active></span></summary>
 <div class=filters oninput="applyFilter(event.target)">
 <label>Conference<select name=conf><option value="">Any</option>${[
   ...new Set(schools.map((i) => T[i][1])),
 ]
   .sort()
   .map((n) => `<option>${n}</option>`)
   .join("")}</select></label>
 <label>Years left¹<select name=years><option value="">Any</option><option value=1>1 year</option><option value=2>2 years</option><option value=3>3 years</option></select></label>
 <label>Min height<select name=height><option value="">Any</option>${Array.from({ length: 27 }, (_, k) => `<option value=${k + 64}>${Math.floor((k + 64) / 12)}′ ${(k + 64) % 12}″</option>`).join("")}</select></label>
 ${[19, 10, 11, 12, 18, 16, 17, 9, 8, 13, 14].map((k) => `<label>Min ${cols[k] || "OVR"}<input name="${k}" type=number min=0 step=any placeholder="Any"></label>`).join("")}
 </div><div class="row wrap"><small>¹ Estimated seasons after 2026–27 based on listed class.</small><button class=push onclick="go(2)">Clear all</button></div></details>`;
}
function applyFilter(el) {
  if (el.value === "") delete criteria[el.name];
  else criteria[el.name] = el.value;
  const count = Object.keys(criteria).length;
  $("#active").textContent = count ? " · " + count : "";
  limit = 60;
  rows();
}
function matches(i) {
  return Object.entries(criteria).every(([key, v]) => {
    if (key == "conf") return T[P[i][0]][1] == v;
    if (key == "years") return { FR: 3, SO: 2, JR: 1 }[P[i][4]] == v;
    return Number(key == "height" ? height(i) : value(i, +key)) >= Number(v);
  });
}
const positions = ["PG", "SG", "SF", "PF", "C"];
function syncDepth() {
  const auto = !s.depth;
  const d = (s.depth ??= { slots: [], mins: [] });
  d.slots = d.slots.map((i) => (s.roster.includes(i) ? i : null));
  const remaining = s.roster
    .filter((i) => !d.slots.includes(i))
    .sort((a, b) => (scores[b]?.ovr || 0) - (scores[a]?.ovr || 0));
  for (let j = 0; j < Math.max(15, s.roster.length); j++) {
    if (!d.slots[j]) {
      const target = "GGFFC"[j % 5];
      let idx = remaining.findIndex((i) => P[i][3]?.includes(target));
      d.slots[j] = remaining.splice(Math.max(0, idx), 1)[0] || null;
      d.mins[j] = 0;
    }
  }
  if (auto) allocate();
  save();
}
function allocate() {
  const d = s.depth;
  d.mins = d.slots.map(() => 0);
  for (let j = 0; j < 5; j++) {
    const group = d.slots
      .map((i, k) => (i && k % 5 == j ? k : -1))
      .filter((k) => k >= 0);
    group.forEach(
      (k, n) =>
        (d.mins[k] =
          group.length == 1
            ? 40
            : group.length == 2
              ? [28, 12][n]
              : [27, 10, 3][n] || 0),
    );
  }
  save();
}
const total = () => s.depth.mins.reduce((a, b) => a + b, 0);
function updateMins(input, k) {
  const d = s.depth,
    max = Math.min(40, 200 - total() + d.mins[k]);
  const request = Math.round(+input.value);
  input.value = d.mins[k] = Math.min(max, Math.max(0, request));
  save();
  $("#budget").textContent =
    budget() + (request > max ? " · Reduce other minutes first" : "");
}
function budget() {
  return `${total()} / 200 min · ${200 - total()} left`;
}
function swap(a, b) {
  const d = s.depth;
  if (Number.isInteger(a) && a >= 0 && a < d.slots.length) {
    [d.slots[a], d.slots[b]] = [d.slots[b], d.slots[a]];
    if (!d.slots[a] || !d.slots[b])
      [d.mins[a], d.mins[b]] = [d.mins[b], d.mins[a]];
  }
  picked = null;
  render();
}
function pick(k) {
  if (picked !== null) return swap(picked, k);
  if (s.depth.slots[k]) {
    picked = k;
    render();
  }
}
function slot(k) {
  const i = s.depth.slots[k];
  return `<div class="slot ${picked === k ? "selected" : ""}" ondragover="event.preventDefault()" ondrop="event.preventDefault();swap(Number(event.dataTransfer.getData('application/slot')||-1),${k})">
 <button draggable="${!!i}" ondragstart="event.dataTransfer.setData('application/slot','${k}')" onclick="pick(${k})" aria-pressed="${picked === k}">${i ? face(i) + `<span>${P[i][1]}<small>${P[i][3]} · ${P[i][5] || "—"}</small></span>` + badge(i) : "Open slot"}</button>
 ${i ? `<label><input aria-label="Minutes for ${P[i][1]}" type=number min=0 max=40 value="${s.depth.mins[k]}" onchange="updateMins(this,${k})"> min</label>` : ""}</div>`;
}
function chart() {
  syncDepth();
  return `<section class=depth><div class="row wrap"><h2>Depth Chart</h2><b id=budget aria-live=polite>${budget()}</b><button class=push onclick="allocate();render()">Auto minutes</button><button onclick="picked=null;delete s.depth;render()">Auto lineup</button></div>
 <p>${picked === null ? "Drag a player or tap two slots to swap. Minutes stay with occupied slots." : "Moving " + P[s.depth.slots[picked]][1] + " · Choose a destination or tap again to cancel."} Reduce minutes before adding more. Changes save automatically.</p>
 <div class=board><div class=head><b>POS</b><b>STARTER</b><b>BACKUP</b><b>THIRD</b></div>
 ${positions.map((pos, j) => `<div class=lane><strong>${pos}</strong>${[0, 5, 10].map((n) => slot(n + j)).join("")}</div>`).join("")}</div>
 ${
   s.depth.slots.length > 15
     ? "<h3>Reserves</h3><div class=grid>" +
       s.depth.slots
         .slice(15)
         .map((_, j) => slot(j + 15))
         .join("") +
       "</div>"
     : ""
 }</section>`;
}
go(0);
