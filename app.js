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
const mascots = {
  2005: "img/alt2005.gif",
  2006: "img/alt2006.gif",
  333: "img/alt333.gif",
  2026: "img/alt2026.gif",
  9: "img/alt9.gif",
  12: "img/alt12.gif",
  349: "img/alt349.gif",
  2: "img/alt2.gif",
  239: "img/alt239.gif",
  2065: "img/alt2065.gif",
  2066: "img/alt2066.gif",
  225: "img/alt225.gif",
  13: "img/alt13.gif",
  2239: "img/alt2239.gif",
  25: "img/alt25.gif",
  232: "img/alt232.gif",
  2429: "img/alt2429.gif",
  236: "img/alt236.gif",
  2132: "img/alt2132.gif",
  228: "img/alt228.gif",
  172: "img/alt172.gif",
  2172: "img/alt2172.gif",
  150: "img/alt150.gif",
  2184: "img/alt2184.gif",
  2198: "img/alt2198.gif",
  2199: "img/alt2199.gif",
  339: "img/alt339.gif",
  2217: "img/alt2217.gif",
  161: "img/alt161.gif",
  2230: "img/alt2230.gif",
  231: "img/alt231.gif",
  2244: "img/alt2244.gif",
  45: "img/alt45.gif",
  46: "img/alt46.gif",
  61: "img/alt61.gif",
  2755: "img/alt2755.gif",
  2261: "img/alt2261.png",
  2272: "img/alt2272.gif",
  107: "img/alt107.gif",
  248: "img/alt248.gif",
  70: "img/alt70.gif",
  314: "img/alt314.gif",
  66: "img/alt66.png",
  2296: "img/alt2296.gif",
  55: "img/alt55.gif",
  256: "img/alt256.gif",
  338: "img/alt338.gif",
  96: "img/alt96.gif",
  99: "img/alt99.gif",
  2325: "img/alt2325.gif",
  2320: "img/alt2320.gif",
  288: "img/alt288.gif",
  2348: "img/alt2348.gif",
  2352: "img/alt2352.gif",
  2351: "img/alt2351.gif",
  269: "img/alt269.gif",
  276: "img/alt276.gif",
  120: "img/alt120.gif",
  113: "img/alt113.gif",
  2771: "img/alt2771.gif",
  193: "img/alt193.gif",
  2390: "img/alt2390.gif",
  130: "img/alt130.gif",
  135: "img/alt135.gif",
  344: "img/alt344.gif",
  149: "img/alt149.gif",
  2426: "img/alt2426.gif",
  158: "img/alt158.gif",
  2448: "img/alt2448.gif",
  153: "img/alt153.gif",
  2464: "img/alt2464.gif",
  77: "img/alt77.gif",
  87: "img/alt87.gif",
  195: "img/alt195.gif",
  194: "img/alt194.gif",
  197: "img/alt197.gif",
  2483: "img/alt2483.gif",
  2492: "img/alt2492.gif",
  221: "img/alt221.gif",
  2502: "img/alt2502.gif",
  2504: "img/alt2504.gif",
  2506: "img/alt2506.gif",
  163: "img/alt163.gif",
  2509: "img/alt2509.gif",
  2515: "img/alt2515.gif",
  227: "img/alt227.gif",
  242: "img/alt242.gif",
  2520: "img/alt2520.gif",
  2523: "img/alt2523.gif",
  164: "img/alt164.gif",
  16: "img/alt16.gif",
  2529: "img/alt2529.gif",
  2608: "img/alt2608.gif",
  2534: "img/alt2534.gif",
  21: "img/alt21.gif",
  2539: "img/alt2539.gif",
  2547: "img/alt2547.gif",
  2569: "img/alt2569.gif",
  58: "img/alt58.gif",
  2582: "img/alt2582.gif",
  2900: "img/alt2900.gif",
  284: "img/alt284.gif",
  183: "img/alt183.gif",
  2628: "img/alt2628.gif",
  2627: "img/alt2627.gif",
  218: "img/alt218.gif",
  2633: "img/alt2633.gif",
  2640: "img/alt2640.gif",
  2641: "img/alt2641.png",
  2643: "img/alt2643.gif",
  2649: "img/alt2649.gif",
  2653: "img/alt2653.gif",
  27: "img/alt27.gif",
  28: "img/alt28.gif",
  2116: "img/alt2116.gif",
  26: "img/alt26.gif",
  2638: "img/alt2638.png",
  328: "img/alt328.gif",
  3101: "img/alt3101.gif",
  2670: "img/alt2670.gif",
  238: "img/alt238.png",
  222: "img/alt222.gif",
  258: "img/alt258.gif",
  259: "img/alt259.gif",
  154: "img/alt154.gif",
  264: "img/alt264.gif",
  275: "img/alt275.gif",
  43: "img/alt43.gif",
  2754: "img/alt2754.gif",
};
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
      : `<div class=hero style="--team:#${team == "150" ? "1348ab" : t[2]}"><img class="mascot ${mascots[team] ? "alternate" : ""}" alt="" src="${mascots[team] || "img/" + team + ".png"}">${logo(team)}<div><div class=eyebrow>${sim ? "Simulated roster" : "My team"}</div><div class=row><h1>${t[0]}</h1><button class=bare aria-label="Switch team" onclick="go(1)">${icon("chevron-down")}</button></div><div style="margin-top:8px"><small>${t[1]} &nbsp; • &nbsp; NCAA Division I &nbsp; • &nbsp; ${sim ? "2027–28" : "2026–27"}</small></div></div><button class="primary push" onclick="${!sim ? "simulate()" : page == 2 ? "go(0)" : "go(2)"}">${icon(!sim ? "fast-forward" : page == 2 ? "users" : "user-plus")} ${!sim ? "Sim to Next Year" : page == 2 ? "View Roster" : "Add Players"}</button></div>`) +
    (page == 0
      ? `<div class=grid>${cards.map(([a, b, c, d, e]) => `<div class=card><span class=tile style="--bg:${d};--fg:${e}">${icon(c)}</span><div><small>${a}</small><div class=number>${b}</div></div></div>`).join("")}</div>${sim ? `<div class="row wrap sections"><button onclick="reset()">Reset season</button><button onclick="departed()">Departures</button><button class=push onclick="snapshot()">${icon("save")} Save roster</button></div>` : ""}`
      : "") +
    (page == 0 || page == 2 ? `<div id=plan>${plan()}</div>` : "") +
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
  else {
    a.push(i);
  }
  if (s.depth) syncDepth();
  modal.close();
  if (page == 2) {
    refreshPlan();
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
  s.savedGrades ??= [];
  s.savedGrades[s.saved.length] = strength(s.roster, s.depth?.slots);
  s.saved.push([...s.roster]);
  go(3);
}
function comparison() {
  let sets = [original(), s.roster, ...s.saved];
  return `<section><div class=tools><h2>Compare rosters</h2><button class=push onclick="snapshot()">Save current roster</button></div><p style="margin:0 22px 20px">Sums of individual 2026–27 per-game averages. These totals do not predict team performance. Players without stats are excluded from totals.</p><div class=scroll><table><thead><tr><th>ROSTER</th><th>PLAYERS</th>${labels.map((l) => `<th>${l.toUpperCase()}</th>`).join("")}<th>WITH STATS</th><th>PPG</th><th>RPG</th><th>APG</th><th>SPG</th><th>BPG</th><th></th></tr></thead><tbody>${sets
    .map(
      (r, j) =>
        `<tr onclick="lineup(${j})"><td>${["Original", "Current"][j] || "Saved " + (j - 1)}</td><td>${r.length}</td>${ranked(
          j === 0
            ? baselines[team]
            : j === 1
              ? strength(r, s.depth?.slots)
              : (s.savedGrades?.[j - 2] ?? strength(r)),
        )
          .map((n, k) => `<td>${formatGrade(n, k)}</td>`)
          .join(
            "",
          )}<td>${r.filter((i) => P[i][8]).length}</td>${[10, 11, 12, 13, 14].map((k) => `<td>${r.reduce((a, i) => a + (+P[i][k] || 0), 0).toFixed(1)}</td>`).join("")}<td>${j > 1 ? `<button onclick="event.stopPropagation();s.savedGrades?.splice(${j - 2},1);s.saved.splice(${j - 2},1);render()">Delete</button>` : "View"}</td></tr>`,
    )
    .join("")}</tbody></table></div></section>`;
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
const byRating = (a, b) => (scores[b]?.ovr || 0) - (scores[a]?.ovr || 0);
function arrange(roster, slots) {
  const available = roster.filter((i) => !slots.includes(i)).sort(byRating);
  for (let j = 0; j < Math.max(15, roster.length); j++) {
    if (slots[j]) continue;
    const idx = available.findIndex((i) => P[i][3]?.includes("GGFFC"[j % 5]));
    slots[j] = available.splice(Math.max(0, idx), 1)[0] || null;
  }
  return slots;
}
function syncDepth() {
  const auto = !s.depth;
  const d = (s.depth ??= { slots: [], mins: [] });
  const prev = d.slots;
  d.slots = arrange(
    s.roster,
    prev.map((i) => (s.roster.includes(i) ? i : null)),
  );
  d.mins = d.slots.map((i, j) => (i && prev[j] === i ? d.mins[j] : 0));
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
const labels = [
  "Overall",
  "Offense",
  "Defense",
  "Starting five",
  "Bench",
  "National rank",
];
function strength(roster, slots) {
  const starters = (slots || arrange(roster, [])).slice(0, 5).filter(Boolean);
  const bench = roster
    .filter((i) => !starters.includes(i))
    .sort(byRating)
    .slice(0, 5);
  const mean = (group, key) =>
    group.reduce((n, i) => n + (scores[i]?.[key] ?? 60), 0) / 5;
  const round = (n) => Math.round(n * 10) / 10;
  const combined = (key) =>
    round(0.7 * mean(starters, key) + 0.3 * mean(bench, key));
  return [
    combined("ovr"),
    combined("off"),
    combined("def"),
    round(mean(starters, "ovr")),
    round(mean(bench, "ovr")),
  ];
}
const baselines = Object.fromEntries(
  schools.map((t) => [t, strength(ids.filter((i) => P[i][0] === t))]),
);
function ranked(values) {
  const rank =
    1 + schools.filter((t) => t !== team && baselines[t][0] > values[0]).length;
  return [...values, rank];
}
// Compare rounded grades within each category so identical displayed scores share a color.
const gradeScale = [
  ["#83162b","#fff"], ["#b5263d","#fff"], ["#f5a6a5","#691425"],
  ["#ffe1dd","#8d2932"], ["#edf0f5","#39465c"],
  ["#d6f5df","#145737"], ["#85dda9","#073f2a"],
  ["#087449","#fff"], ["#00472d","#fff"]
];
function formatGrade(n,k){
 const value=Math.round(n);
 let percentile;
 if(k===5) percentile=(schools.length-value)/(schools.length-1);
 else{
 let below=0,tied=0;
 for(const t of schools){
 const other=Math.round(baselines[t][k]);
 if(other<value)below++;
 if(other===value)tied++;
 }
 percentile=(below+tied/2)/schools.length;
 }
 const [bg,ink]=gradeScale[Math.round(percentile*(gradeScale.length-1))];
 return `<b class="team-grade" style="background:${bg};color:${ink}">${k===5?"#":""}${value}</b>`;
}
function strengthPanel() {
  const now = ranked(strength(s.roster, s.depth?.slots)),
    base = ranked(baselines[team]);
  return `<div><div class=row><h3>Team Strength</h3><button class="push bare" onclick="explainStrength()">How ratings work</button></div>
 <div class=grades>${labels
   .map((name, k) => {
     const delta = (Math.round(now[k])-Math.round(base[k]))*(k===5?-1:1);
     return `<div><small>${name}</small>${formatGrade(now[k], k)} <span class="${delta > 0 ? "rise" : delta < 0 ? "fall" : ""}">${delta ? (delta > 0 ? "▲" : "▼") + Math.abs(delta) : "—"}</span></div>`;
   })
   .join(
     "",
   )}</div><small>Change vs. original roster · PortalGM estimates</small></div>`;
}
function explainStrength() {
  pop(
    "Team Strength",
    `<p>Overall, offense and defense each combine 70% of the starting five’s average with 30% of the five highest-rated reserves’ average. Both groups use overall rating to select players.</p><p>The depth chart determines starters. Auto lineups prioritize position fit. Minutes do not affect these scores. Unrated players count as 60 and vacant spots as zero.</p><p>Colors compare each category with the original Division I rosters. Dark green marks the strongest results and dark red the weakest. National rank uses overall before rounding to compare your team against the other ${schools.length - 1} original teams. Ties share a rank. Arrows show improvement or decline from your original automatic lineup. This is a simulated ranking.</p><button onclick="go(4)">Edit depth chart</button>`,
  );
}
function refreshPlan() {
  save();
  if ($("#plan")) $("#plan").innerHTML = plan();
  rows();
}
const needs = [
  ["Guards", 4, "Four guards", (i) => P[i][3]?.includes("G")],
  ["Forwards", 4, "Four forwards", (i) => P[i][3]?.includes("F")],
  ["Centers", 2, "Two centers", (i) => P[i][3]?.includes("C")],
  ["Playmaking", 2, "Two players with 3+ APG", (i) => +P[i][12] >= 3, 12],
  [
    "Shooting",
    3,
    "Three players shooting 36%+ from three",
    (i) => +P[i][18] >= 36,
    18,
  ],
  ["Rebounding", 2, "Two players with 5+ RPG", (i) => +P[i][11] >= 5, 11],
  ["Rim protection", 1, "One player with 1+ BPG", (i) => +P[i][14] >= 1, 14],
  ["Scoring", 3, "Three players with 10+ PPG", (i) => +P[i][10] >= 10, 10],
];
function assess() {
  return needs
    .map(([name, target, description, test, stat], index) => {
      const fits = (i) =>
        !!test(i) && (!stat || (+P[i][8] >= 3 && +P[i][9] >= 12));
      const count = s.roster.filter(fits).length;
      return {
        name,
        target,
        description,
        index,
        count,
        fits,
        stat,
        gap: Math.max(0, 1 - count / target),
      };
    })
    .sort((a, b) => b.gap - a.gap);
}
function plan() {
  const report = assess(),
    gaps = report.filter((n) => n.gap);
  return `<section class=planning>
${strengthPanel()} <div><div class=row><h3>Team Needs</h3><button class="push bare" onclick="recommend()">View recommendations →</button></div>
 <div class="row wrap targets">${(gaps.length ? gaps : report)
   .slice(0, 3)
   .map(
     (n) =>
       `<button onclick="recommend(${n.index})" class="${n.gap === 1 ? "urgent" : n.gap ? "short" : "met"}">${n.name} ${n.count}/${n.target}</button>`,
   )
   .join("")}</div>
 <small>${gaps.length ? gaps[0].description + " needed. " + gaps.length + " of 8 targets below goal." : "All eight targets met. Explore upgrades by role."}</small></div></section>`;
}
function recommend(index) {
  const report = assess(),
    focus = report.find((n) => n.index === index) || report[0];
  const candidates = ids
    .filter(
      (i) =>
        P[i][0] != team &&
        P[i][4] != "SR" &&
        !s.roster.includes(i) &&
        focus.fits(i),
    )
    .map((i) => {
      const extra = report.filter(
        (n) => n.gap && n.index !== focus.index && n.fits(i),
      );
      return { i, extra, rank: (scores[i]?.ovr ?? 59) + extra.length * 4 };
    })
    .sort((a, b) => b.rank - a.rank);
  pop(
    "Transfer recommendations",
    `<p>${s.sim ? "Current rotation" : "Current roster before graduation"}</p>
 <select aria-label="Team need" style="width:100%" onchange="recommend(+this.value)">${report.map((n) => `<option value="${n.index}" ${n === focus ? "selected" : ""}>${n.name} · ${n.count}/${n.target} · ${n.gap === 1 ? "Critical" : n.gap ? "Needs depth" : "Met"}</option>`).join("")}</select>
 <p>${focus.description}. ${focus.stat ? "Stat targets require 3+ games and 12+ MPG." : ""} Ranked by OVR with a four-point bonus for each additional gap filled.</p>
 ${!s.sim ? '<button onclick="simulate()">Sim to Next Year to recruit</button>' : ""}
 <div class=list>${
   candidates
     .slice(0, 8)
     .map(
       ({ i, extra }) =>
         `<div class="row prospect"><button class=bare onclick="profile('${i}')">${badge(i)}<span>${P[i][1]}<small>${T[P[i][0]][3]} · ${P[i][3]}</small><small>${focus.stat ? P[i][focus.stat] + " " + cols[focus.stat] : focus.name}${extra.length ? " + " + extra.map((n) => n.name).join(", ") : ""}</small></span></button>${s.sim ? `<button class=push onclick="toggle('${i}');recommend(${focus.index})">Add</button>` : ""}</div>`,
     )
     .join("") || "<p>No matches for this need. Try another role.</p>"
 }</div>`,
  );
}
for (const state of Object.values(db)) {
  if (state?.roster) {
    delete state.cap;
    delete state.offers;
  }
}
go(0);
