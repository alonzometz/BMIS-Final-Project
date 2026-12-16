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
function loadDatabase(){
  try{
    const raw=localStorage.getItem('portalGM')
    if(!raw)return {}
    const stored=JSON.parse(raw)
    if(stored && typeof stored==='object' && !Array.isArray(stored))return stored
    throw new TypeError('Invalid roster database')
  }catch{
    try{
      const damaged=localStorage.getItem('portalGM')
      if(damaged)localStorage.setItem('portalGM.recovery',damaged)
    }catch{}
    return {}
  }
}
let db=loadDatabase(),team=Object.hasOwn(T,db.team)?db.team:'150',s,page=0,q='',filter='',school='',sort=10,dir=-1,limit=60,detail=false
let storageUnavailable=false
const starters=()=>s.starters??=[]
const original=()=>ids.filter(id=>P[id][0]==team),save=()=>{db.team=team;try{localStorage.portalGM=JSON.stringify(db)}catch{storageUnavailable=true}},logo=i=>`<img src="img/${i}.png" onerror="this.style.visibility='hidden'">`,face=i=>`<img loading=lazy class=face src="${P[i][0]=='150'?'img/':'https://a.espncdn.com/i/headshots/mens-college-basketball/players/full/'}${i}.png" onerror="this.onerror=null;this.src='img/${P[i][0]}.png'">`
function teamState(id){
  const current=db[id]
  if(!current || !Array.isArray(current.roster))return db[id]={roster:[...originals[id]],saved:[],starters:[]}
  const valid=roster=>[...new Set(roster.map(String).filter(key=>Object.hasOwn(P,key)))]
  current.roster=valid(current.roster)
  const snapshots = Array.isArray(current.saved) ? current.saved : []
  current.saved = snapshots.flatMap((snapshot, index) => {
    // Older saves contain just the player IDs.
    const ids = Array.isArray(snapshot) ? snapshot : snapshot?.roster
    if (!Array.isArray(ids)) return []
    const roster = valid(ids)
    const starters = Array.isArray(snapshot.starters)
      ? valid(snapshot.starters).filter(id => roster.includes(id)).slice(0, 5) : []
    const previousGrades = snapshot.previousGrades ?? (Array.isArray(snapshot) ? current.savedGrades?.[index] : null)
    return [{roster, starters, rank:snapshot.rank ?? null, previousGrades}]
  })
  if (current.depth) {
    if (Array.isArray(current.depth.slots) && Array.isArray(current.depth.mins)) {
      const seen = new Set()
      current.depth.slots = current.depth.slots.map(id => {
        if (!current.roster.includes(id) || seen.has(id)) return null
        seen.add(id)
        return id
      })
      current.starters = current.depth.slots.slice(0,5).filter(Boolean)
    } else delete current.depth
  }
  current.starters=Array.isArray(current.starters)?valid(current.starters).filter(key=>current.roster.includes(key)).slice(0,5):[]
  return current
}
function go(n, t = team) {
  picked = null;
  historical = advanced = fitsOnly = false;
  years = [];
  criteria = {};
  page = n;
  team = t;
  s = db[t];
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
  refreshLeague();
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
      ? `<section class="team-summary"><h2>Team stats · Roster totals</h2>${totalStrip(r)}<small>Sum of 2026–27 player averages · ${r.filter(id => Number(P[id][8]) > 0).length} of ${r.length} players with stats</small></section><div class=grid>${cards.map(([a, b, c, d, e]) => `<div class=card><span class=tile style="--bg:${d};--fg:${e}">${icon(c)}</span><div><small>${a}</small><div class=number>${b}</div></div></div>`).join("")}</div>${sim ? `<div class="row wrap sections"><button onclick="reset()">Reset season</button><button onclick="departed()">Departures</button><button onclick="editRotation()">Starting five (${starters().length}/5)</button><button class=push onclick="snapshot()">${icon("save")} Save roster</button></div>` : ""}`
      : "") +
    (page == 0 || page == 2 ? `<div id=plan>${plan()}</div>` : "") +
    (comparisonPick ? `<div class="compare-pick">Comparing ${P[comparisonPick][1]} · Open another profile and choose Compare now. ${compareButton(comparisonPick)}</div>` : "") +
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
          }<select aria-label="Filter" onchange="filter=this.value;limit=60;rows()"><option value="">All ${page == 1 ? "Conferences" : "Positions"}</option>${(page == 1 ? [...new Set(schools.map((i) => T[i][1]))].sort() : ["G", "F", "C"]).map((x) => `<option>${x}</option>`).join("")}</select>${page == 1 ? "" : `<button onclick="detail=!detail;this.lastChild.textContent=detail?' Basic stats':' More stats';rows()">${icon("sliders-horizontal")} ${detail ? 'Basic stats' : 'More stats'}</button>`}</div>${page == 2 ? '<p style="margin:0 22px 18px">Hypothetical candidates from other schools. Listed seniors are excluded. ' + (sim ? "" : "Sim to next year to add players.") + "</p>" : ""}${page == 2 ? portalTools() + advancedFilters() : ""}<div id=results></div></section>`) +
    `<footer>Men’s Division I basketball &nbsp; • &nbsp; ESPN roster and statistics snapshot, Dec 14, 2026<br>All stats reflect 2026–27. A dash means data is unavailable.</footer>`;
  if (storageUnavailable) main.insertAdjacentHTML('afterbegin','<p role="status">Changes are only available for this session.</p>')
  if (page < 3) {
    $('input[placeholder]').value = q
    $('select[aria-label="Filter"]').value = filter
    if (page === 2) {
      $('select[aria-label="School"]').value = school
      for (const field of document.querySelectorAll('.filters [name]')) field.value = criteria[field.name] ?? ''
      $('#active').textContent = Object.keys(criteria).length || ''
    }
    rows()
  }
  icons();
}
function value(i, k) {
  let a = P[i];

  if (k == 19) return scores[i]?.ovr;
  if (k == 0) return T[a[0]][3];
  if (k == 4 && s.sim) return { FR: "SO", SO: "JR", JR: "SR", SR: "SR" }[a[k]];
  return a[k];
}
function portalTools() {
  return `<div class="needs">${boardButton()}<button aria-pressed="${fitsOnly}" onclick="fitsOnly=!fitsOnly;render()">Fits only</button>
    <span>${assess().filter(n => n.gap).map(n => n.name).join(' · ') || 'No clear gaps detected'}</span>
    <small>Simulated transfer likelihood uses playing time only. 25+ MPG is low, under 12 is higher, otherwise medium. At least five games required. Player intentions are unknown.</small>
    <small>Skill fits require 3+ games and 12+ MPG. Shooting volume is unavailable. Position needs use listed positions. Signed players stay visible.</small></div>`
}
function available(i) {
  return P[i][0] != team && P[i][4] != 'SR' &&
    (!owners.has(i) || owners.get(i) == P[i][0] || owners.get(i) == team)
}
function rows() {
  const gaps = page === 2 ? assess().filter(n => n.gap) : []
  const fit = i => s.roster.includes(i) ? '' : gaps.filter(n => n.fits(i)).map(n => n.name).join(' · ')

  let teams = page == 1,
    arr = (
      teams
        ? schools
        : page == 2
          ? ids.filter(
              (i) =>
                matches(i) &&
                available(i) && (!fitsOnly || fit(i) || s.roster.includes(i)) &&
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
      ? `<p class="total-note">Roster totals sum each player’s 2026–27 per-game averages. Missing stats are excluded.</p><div class=grid>${arr.map((i) => `<button class=team onclick="go(0,'${i}')">${logo(i)}<div>${T[i][0]}<small>${T[i][1]} · ${rankText(league[i])}</small>${totalStrip(db[i].roster)}</div></button>`).join("")}</div>`
      : `<div class="scroll player-table ${detail ? 'expanded' : 'compact'}"><table><thead><tr>${c.map((k) => `<th data-col="${k}" class="${k == sort ? "sorted" : ""}" onclick="dir=sort==${k}?-dir:${k}<8?1:-1;sort=${k};rows()">${k == 19 ? "OVR" : cols[k].toUpperCase()} ${k == sort ? (dir < 0 ? "↓" : "↑") : ""}</th>`).join("")}<th></th></tr></thead><tbody>${[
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
              `<tr onclick="profile('${i}')">${c.map((k) => `<td data-col="${k}" class="${sort == k ? "sorted" : ""}">${k == 1 ? `<button class="bare player" onclick="event.stopPropagation();profile('${i}')">${face(i)}${P[i][1]} <span class=jersey>${P[i][2] ? "#" + P[i][2] : ""}</span></button>${page===2 ? `<div class="signal">${star(i,'row')}<small>${s.roster.includes(i) ? 'On roster' : transferSignal(i)+' transfer likelihood'}</small></div>` : ''}${fit(i) ? `<small class="fit">${fit(i)}</small>` : ""}` : k == 19 ? badge(i) : k == 3 ? `<span class="pos ${P[i][3]}">${P[i][3] || "—"}</span>` : (value(i, k) ?? "—")}</td>`).join("")}<td>${s.sim ? `<button ${page===2 && s.roster.includes(i) ? "disabled" : ""} style="padding:7px" onclick="event.stopPropagation();toggle('${i}')">${s.roster.includes(i) ? page===2 ? "On roster" : "Drop" : "+ Add"}</button>` : icon("chevron-right")}</td></tr>`,
          )
          .join(
            "",
          )}</tbody></table></div>${page === 0 ? `<div class="roster-footer">
            <h3>Full roster totals</h3>
            ${totalStrip(s.roster, true)}
            <small>Sum of player averages per game · Includes all ${s.roster.length} roster spots, even when filtered. Missing stats are excluded.</small>
          </div>` : ""}${arr.length > limit ? '<button style="margin:15px auto" onclick="limit+=60;rows()">Show more</button>' : ""}`;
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
    "<p>Choose your program in All Teams. All teams share one simulation, stored in this browser.</p><p>Sim to Next Year advances one season. Review graduating seniors and adjust the list for eligibility exceptions. Unknown classes return by default.</p><p>Drop players, restore departures, and add hypothetical transfers from other schools. Save different rosters to compare their production. Click a player for individual stats.</p>",
  );
}
function profile(i) {
  pop(
    P[i][1],
    `<p>${T[P[i][0]][0]} • 2026–27</p><div class="row wrap">${star(i,'profile')}${boardButton()}${compareButton(i)}</div>${ratings(i)}<div class=stats>${cols.map((c, k) => (k < 2 ? "" : `<div><small>${c}</small>${P[i][k] ?? "—"}</div>`)).join("")}</div>${s.sim ? `<button ${page===2 && s.roster.includes(i) ? "disabled" : ""} class=primary onclick="toggle('${i}')">${s.roster.includes(i) ? page===2 ? "On roster" : "Drop player" : "Add to roster"}</button>` : ""}`,
  );
}
function simulate() {
  pop(
    "Sim to 2027–28",
    `<p>All teams advance together. Listed seniors leave by default. Checked players leave your team. Adjust these eligibility assumptions before advancing.</p><div class=list>${original()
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
  setSeason(true)
  s.roster = Array.from(modal.querySelectorAll('input:not(:checked)'), input => input.value)
  go(0)
}
function toggle(id) {
  if (s.roster.includes(id)) {
    removePlayer(s, id)
  } else {
    const owner = owners.get(id)
    if (owner) removePlayer(db[owner], id)
    s.roster.push(id)
  }
  modal.close()
  render()
}
function editRotation(){
  const selected=starters()
  const choices=s.roster.map(id=>`<label><input type="checkbox" value="${id}" ${selected.includes(id)?'checked':''}>${P[id][1]} <b class="push">${P[id][3]||'—'}</b></label>`).join('')
  pop('Starting five',`<p>Choose up to five starters for your current roster.</p><div class="list" onchange="updateRotationChoices()">${choices}</div><p role="status" id="starter-count"></p><button class="primary" onclick="saveRotation()">Save starters</button>`)
  updateRotationChoices()
}
function updateRotationChoices(){
  const count=modal.querySelectorAll('input:checked').length
  modal.querySelector('#starter-count').textContent=`${count} of 5 starters selected`
  modal.querySelectorAll('input').forEach(input=>{input.disabled=count>=5&&!input.checked})
}
function saveRotation(){
  s.starters=Array.from(modal.querySelectorAll('input:checked'),input=>input.value)
  delete s.depth
  modal.close()
  render()
}
function departed(){pop('Departures','<div class=list>'+original().filter(i=>!s.roster.includes(i)).map(i=>`<p class=row>${P[i][1]} ${owners.has(i)?' · Recall from '+T[owners.get(i)][0]:''}<button class=push onclick="toggle('${i}')">Restore</button></p>`).join('')+'</div>')}
function reset(){pop('Reset season?',`<p>Reset all teams to 2026–27 and clear transfers and starters? Saved comparisons will remain.</p><button class=primary onclick="setSeason(false);go(0)">Reset season</button>`)}
function snapshot(){s.saved.push({roster:[...s.roster],starters:[...starters()],rank:league[team].rank});go(3)}
function rosterChanges(){
  const baseline=original()
  const arrivals=s.roster.filter(id=>!baseline.includes(id))
  const departures=baseline.filter(id=>!s.roster.includes(id))
  const names=players=>players.map(id=>P[id][1]).join(', ')||'None'
  const positions=['G','F','C']
  const count=(roster,pos)=>roster.filter(id=>P[id][3]?.includes(pos)).length
  return `<div class="changes"><div><h3>Arrivals (${arrivals.length})</h3><p>${names(arrivals)}</p></div><div><h3>Departures (${departures.length})</h3><p>${names(departures)}</p></div><div><h3>Position depth</h3><p>Original → current</p>${positions.map(pos=>`<span class="pos ${pos}">${pos} ${count(baseline,pos)} → ${count(s.roster,pos)}</span>`).join(' ')}</div></div>`
}
const comparisonStats = [
  ['Points', 10], ['Rebounds', 11], ['Assists', 12],
  ['Steals', 13], ['Blocks', 14], ['Turnovers', 15]
]

function totalStrip(roster, fullNames = false) {
  const cells = comparisonStats.map(([name, column]) => {
    const value = rosterTotal(roster, column)?.toFixed(1) ?? '—'
    return `<span title="${name} per game"><small>${fullNames ? name : column === 15 ? 'TOPG' : cols[column]}</small><b>${value}</b></span>`
  })
  return `<div class="totals">${cells.join('')}</div>`
}

function rosterTotal(roster, column) {
  const values = roster.map(id => P[id][column]).filter(value => value != null && value !== '')
  if (!values.length) return null
  // Compare at the same precision shown on screen.
  return values.reduce((sum, value) => sum + Math.round(Number(value) * 10), 0) / 10
}

let historical = false
let advanced = false
let years = []

function ratio(numerator, denominator, scale = 1) {
  return Number.isFinite(numerator) && denominator > 0 ? scale * numerator / denominator : null
}

function historicalRows(left, right) {
  const metrics = advanced ? [
    ['eFG%', data => ratio(data.fgm + 0.5 * data.threeMade, data.fga, 100)],
    ['TS%', data => ratio(data.points, 2 * (data.fga + 0.44 * data.fta), 100)],
    ['AST/TO', data => ratio(data.assists, data.turnovers)],
    ['3PA/FGA', data => ratio(data.threeAttempts, data.fga)],
    ['FTA/FGA', data => ratio(data.fta, data.fga)]
  ] : comparisonStats.map(([label]) => [label, data => ratio(data[label.toLowerCase()], data.games)])
  return metrics.map(([label, measure]) => {
    const rate = advanced && !label.endsWith('%')
    const neutral = label === '3PA/FGA' || label === 'FTA/FGA'
    return statRow(measure(left), measure(right), label, rate ? 2 : 1, neutral)
  }).join('')
}

function seasonLineup(year, full = true) {
  const data = seasons[team][year]
  const extras = data.withoutAppearances
  const controls = extras ? `<div class="compare-controls">
    <div role="group" aria-label="Roster membership">
      <button aria-pressed="${full}" onclick="seasonLineup('${year}',true)">Full roster (${data.players.length + extras.length})</button>
      <button aria-pressed="${!full}" onclick="seasonLineup('${year}',false)">Played (${data.players.length})</button>
    </div>
    <a href="${data.rosterSource}" target="_blank" rel="noopener">Official roster ↗</a>
  </div>` : ''
  const rows = data.players.map(([name, games, ...totals]) => `<tr>
    <td>${name}</td><td>${games}</td>
    ${totals.map(total => `<td>${(total / games).toFixed(1)}</td>`).join('')}
  </tr>`).join('')
  const inactive = extras && full ? extras.map(name =>
    `<tr><td>${name}</td><td>0</td><td>—</td><td>—</td><td>—</td></tr>`
  ).join('') : ''
  pop(year + ' roster', `<p>${T[team][0]} · ${inactive ? 'A dash means no recorded appearance.' : 'Players with at least one appearance.'}</p>
    ${controls}
    <table class="season-list"><thead><tr><th>Player</th><th>GP</th><th>PPG</th><th>RPG</th><th>APG</th></tr></thead>
    <tbody>${rows}${inactive}</tbody></table>`)
}

function seasonPanel() {
  const archive = seasons[team]
  if (!archive) {
    return `<p class="comparison-note">Past seasons are unavailable for ${T[team][0]}. Select a program with archived stats in All Teams.</p>
      <details class="comparison-note"><summary>See ${Object.keys(seasons).length} supported teams</summary>
      <p>${schools.filter(id => seasons[id]).map(id => T[id][0]).join(' · ')}</p></details>`
  }
  const options = Object.keys(archive).sort()
  if (!years.length) years = options.slice(-2)
  const headings = years.map((year, index) => {
    const data = archive[year]
    return `<th scope="col"><select aria-label="${index ? 'Right' : 'Left'} season" onchange="years[${index}]=this.value;render()">
      ${options.map(option => `<option ${option === year ? 'selected' : ''}>${option}</option>`).join('')}
      </select><small>${data.games} games</small>
      <button onclick="seasonLineup('${year}')">Roster (${data.players.length + (data.withoutAppearances?.length ?? 0)})</button>
      <a href="${data.source}" target="_blank" rel="noopener" aria-label="${year} official stats">Source ↗</a></th>`
  }).join('')
  return `<p class="comparison-note">Official team totals from ${T[team][0]} Athletics · 2023–24 through 2025–26, including postseason. ${archive[years[0]].rosterSource ? 'Open a roster to switch between all listed players and those who played.' : 'Rosters include players who logged a game.'}</p>
    <table class="matchup archive" aria-label="Past seasons">
      <thead><tr><th scope="col">${advanced ? 'Efficiency' : 'Per game'}</th>${headings}</tr></thead>
      <tbody>${historicalRows(...years.map(year => archive[year]))}</tbody>
    </table>
    ${advanced ? `<p class="comparison-note">Effective FG% gives threes extra weight. True shooting uses points ÷ 2(FGA + 0.44 × FTA). AST/TO measures assists per turnover. Three-point and free-throw attempts per field goal attempt describe shot selection. A dash means the rate is unavailable.</p>` : ''}`
}

function comparisonControls() {
  return `<div class="compare-controls">
    <div role="group" aria-label="Comparison">
      <button aria-pressed="${!historical}" onclick="historical=false;render()">My roster</button>
      <button aria-pressed="${historical}" onclick="historical=true;render()">Past seasons</button>
    </div>
    ${!historical || seasons[team] ? `<div role="group" aria-label="Statistics">
      <button aria-pressed="${!advanced}" onclick="advanced=false;render()">Basic</button>
      <button aria-pressed="${advanced}" onclick="advanced=true;render()">Advanced</button>
    </div>` : ''}
  </div>`
}

function planRows(previous, built) {
  function measure(roster, column) {
    if (!advanced) return rosterTotal(roster, column)
    const eligible = roster.filter(id => Number(P[id][9]) > 0 && P[id][column] != null)
    return ratio(rosterTotal(eligible, column), rosterTotal(eligible, 9), 40)
  }
  return comparisonStats.map(([label, column]) =>
    statRow(measure(previous, column), measure(built, column), label)
  ).join('')
}

function statRow(left, right, label, precision = 1, neutral = false) {
  const rounded = value => value == null ? null : Number(value.toFixed(precision))
  const before = rounded(left)
  const after = rounded(right)
  const available = before !== null && after !== null
  const lowerWins = label === 'Turnovers'
  const lead = available && !neutral ? (after - before) * (lowerWins ? -1 : 1) : 0
  const result = available ? (neutral ? 'Shot mix' : 'Tie') : 'No data'
  const cell = (value, wins) => `<td class="${wins ? 'winner' : ''}">
    ${value?.toFixed(precision) ?? '—'}
    ${available && !historical ? `<span class="track"><span style="width:${100 * value / (Math.max(before,after)||1)}%"></span></span>` : ''}
    ${wins ? `<small>Leads by ${Math.abs(lead).toFixed(precision)}</small>` : ''}
  </td>`
  return `<tr>
    <th scope="row">${label}${lowerWins ? '<small>Lower wins</small>' : ''}
      ${lead === 0 ? `<small>${result}</small>` : ''}
    </th>
    ${cell(before, lead < 0)}${cell(after, lead > 0)}
  </tr>`
}

function comparison() {
  if (historical) return `<section><div class="tools"><h2>Compare seasons</h2></div>${comparisonControls()}${seasonPanel()}</section>`
  const previous = original()
  const sets = [previous, s.roster, ...s.saved.map(snapshot => snapshot.roster)]
  function historyGrades(index) {
    if (index === 0) return baseline[team].values
    if (index === 1) return league[team].values
    const snapshot = s.saved[index - 2]
    const grades = strength(snapshot.roster, snapshot.starters)
    return [...grades, snapshot.rank ?? null]
  }
  const coverage = roster => roster.filter(id => Number(P[id][8]) > 0).length
  const heading = (title, roster) => `<th scope="col">${title}<small>${coverage(roster)}/${roster.length} with stats</small></th>`
  return `<section>
    <div class="tools"><h2>Year-over-year comparison</h2><button class="push" onclick="snapshot()">Save current roster</button></div>
    ${comparisonControls()}
    ${modelPanel(true)}
    <p class="comparison-note">${advanced ? 'Per 40 minutes of player time. Each rate uses the sum of player averages divided by summed minutes per game, times 40.' : 'Sums of individual per-game averages. Larger rosters can have higher totals.'} Based on 2026–27 player stats. Players without stats are excluded. These are roster summaries, not team results or projections.</p>
    <table class="matchup" aria-label="Previous season versus your roster">
      <thead><tr><th scope="col">${advanced ? 'Per 40 min' : 'Per game'}</th>${heading('2026–27', previous)}${heading(s.sim ? '2027–28 plan' : 'Current', s.roster)}</tr></thead>
      <tbody>${planRows(previous, s.roster)}</tbody>
    </table>
    ${rosterChanges()}
    <div class="tools"><h3>Roster history</h3></div>
    <div class="scroll"><table><thead><tr><th>ROSTER</th><th>PLAYERS</th><th>WITH STATS</th>${labels.map(name => `<th>${name}</th>`).join("")}
      ${comparisonStats.map(([, column]) => `<th>${cols[column]}</th>`).join('')}<th></th></tr></thead>
      <tbody>${sets.map((roster, index) => `<tr onclick="lineup(${index})">
        <td>${['Original','Current'][index] || 'Saved ' + (index - 1)}</td>
        <td>${roster.length}</td><td>${coverage(roster)}</td>${historyGrades(index).map(formatGrade).map(value => `<td>${value}</td>`).join("")}
        ${comparisonStats.map(([, column]) => `<td>${rosterTotal(roster, column)?.toFixed(1) ?? '—'}</td>`).join('')}
        <td>${index > 1 ? `<button onclick="event.stopPropagation();s.saved.splice(${index - 2},1);render()">Delete</button>` : 'View'}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </section>`
}
function lineup(index) {
  const snapshot = index === 0 ? {roster:original(), starters:[]} : index === 1 ? s : s.saved[index - 2]
  const players = snapshot.roster.map(id => `<p class="player">${face(id)}${P[id][1]}
    ${snapshot.starters.includes(id) ? '<span class="pos G">Starter</span>' : ''}
    <small class="push">${P[id][10] ?? '—'} PPG</small></p>`).join('')
  const legacy = snapshot.previousGrades
  const previous = Array.isArray(legacy) && Number.isFinite(legacy[0])
    ? `<p>Original saved model grade: ${legacy[0]}. The table uses the updated model.</p>` : ''
  pop('Roster details', `${previous}<div class="list">${players}</div>`)
}
// Generated from ESPN game logs. Columns: overall, offense, defense, games, opponent strength.
const gameRatings = {"5241460":[73,76,68,12,-4.0],"5105848":[81,82,84,11,-5.3],"5254337":[74,76,73,11,-3.2],"5174932":[71,74,68,6,-4.7],"5174812":[71,72,73,9,-3.8],"5262128":[72,72,73,7,-3.8],"5174814":[68,69,67,11,-1.5],"5312447":[68,69,67,11,-4.5],"5312444":[67,67,70,12,-3.4],"4684622":[66,67,60,8,-6.1],"5106867":[83,85,78,10,3.8],"5241073":[70,70,70,9,2.6],"5243038":[75,77,71,10,3.6],"5107287":[83,84,78,9,5.3],"4895738":[85,85,85,7,4.3],"5458703":[77,77,77,10,5.1],"5313088":[72,73,70,10,3.3],"5313050":[77,78,74,8,2.2],"5107149":[67,67,68,4,4.7],"5458702":[71,72,69,7,5.7],"5241246":[72,72,73,9,2.7],"5176423":[69,68,70,7,5.5],"5176421":[72,71,73,5,4.9],"5458734":[80,80,81,9,4.8],"5313581":[83,83,82,8,4.1],"5458733":[81,83,77,10,2.8],"5458731":[77,78,78,10,2.7],"5101666":[76,76,76,10,3.2],"5239625":[78,77,83,10,3.3],"5458736":[68,68,68,9,-0.6],"5458735":[69,69,67,8,1.2],"5458732":[66,65,68,8,4.8],"5105544":[82,81,83,10,2.9],"5107810":[76,75,80,10,2.6],"5093143":[74,74,79,14,1.3],"5239746":[76,77,74,14,1.0],"5176529":[74,74,76,7,1.8],"5176058":[75,75,81,14,2.0],"5457739":[71,72,69,13,1.1],"5175745":[71,71,72,14,1.5],"4873136":[81,79,84,14,1.5],"5457740":[78,78,78,14,1.3],"5239745":[71,72,72,14,1.1],"5313686":[86,84,89,12,1.1],"5241715":[78,78,81,11,1.4],"5458786":[71,71,72,11,0.5],"5458785":[79,80,76,12,1.8],"5241712":[76,78,74,12,1.6],"5248295":[73,72,77,12,1.6],"5243061":[65,65,65,2,-1.5],"5175887":[66,66,66,7,2.4],"5458788":[71,72,70,8,3.0],"5458787":[62,62,61,3,-1.3],"5458784":[68,68,67,11,0.1],"5313685":[79,79,79,12,0.7],"5060729":[82,83,79,12,0.6],"5242277":[84,82,88,12,4.1],"5176042":[75,76,74,12,5.1],"5255002":[83,83,80,12,4.2],"5242553":[75,75,79,12,4.1],"5239546":[82,84,75,12,4.3],"5461200":[72,72,69,9,5.5],"5243652":[67,67,67,8,3.5],"5461202":[72,73,71,11,1.8],"5319660":[79,80,78,12,3.2],"5247865":[74,70,82,8,5.7],"5462680":[78,76,81,10,5.7],"5314856":[84,82,90,11,3.2],"5462679":[71,70,74,11,5.2],"5247705":[78,79,75,11,4.5],"5176388":[80,78,85,11,6.2],"5243099":[72,71,74,10,5.5],"5175888":[73,73,72,9,5.4],"5462682":[71,70,73,9,5.9],"5462681":[73,73,72,9,5.7],"5183926":[71,71,71,10,6.4],"5312288":[77,74,85,8,7.0],"5311523":[87,84,92,10,8.2],"5177275":[94,93,94,10,8.5],"5175759":[87,86,88,10,8.2],"5144099":[79,78,82,10,7.3],"5347040":[65,65,65,6,-0.6],"5313093":[71,72,69,10,4.3],"5176444":[87,86,84,10,7.2],"5174636":[69,69,67,9,2.7],"5240380":[66,66,62,6,-0.9],"5455513":[88,87,87,10,7.5],"5238224":[63,63,61,8,-1.7],"5210834":[66,66,61,7,-0.8],"5241594":[78,77,85,7,-0.3],"5238169":[80,79,83,10,-0.4],"5460116":[73,74,74,11,0.2],"5241359":[71,69,81,9,1.5],"5185598":[77,78,77,11,0.3],"5460115":[77,77,80,11,1.2],"4873205":[76,75,79,8,2.3],"5313825":[70,70,70,7,1.5],"5460117":[61,60,66,9,1.8],"5460114":[71,72,70,11,-1.0],"5313822":[70,70,72,11,1.1],"5176031":[87,87,86,12,-1.5],"5101859":[73,73,75,12,-0.7],"5311851":[87,86,88,12,-1.1],"5182413":[83,85,77,12,-1.1],"5060721":[85,88,78,12,-1.5],"5458111":[68,69,66,11,-0.9],"4848644":[72,72,75,12,-1.3],"5458109":[68,68,69,11,-2.2],"5239520":[66,66,67,11,-0.3],"4398147":[78,78,78,12,-1.7],"5105866":[85,82,94,9,0.4],"5458288":[85,85,83,10,0.3],"5239676":[89,89,88,9,0.9],"5236333":[74,72,84,9,-0.7],"5142608":[81,80,86,10,-0.7],"5458289":[71,72,69,10,-0.3],"5239678":[74,73,77,10,0.5],"5175690":[76,77,77,10,-0.2],"5152730":[68,68,67,10,-1.0],"5239626":[68,68,69,7,0.7],"5455025":[75,75,73,6,5.6],"5314282":[78,76,84,11,1.8],"5465511":[76,76,79,10,3.3],"5241633":[73,74,72,9,1.9],"5106680":[80,79,84,12,1.0],"5455023":[71,71,69,8,2.5],"5455021":[69,70,70,11,0.2],"5239675":[74,73,75,11,3.5],"4433038":[74,75,74,10,1.0],"5455024":[68,67,69,10,1.7],"5455020":[65,64,65,6,1.1],"5311767":[70,70,69,9,0.5],"5311763":[74,75,71,11,2.4],"5185184":[64,63,65,4,0.0],"5142723":[80,80,79,10,5.2],"5101809":[91,90,92,12,8.8],"5238203":[87,85,88,12,7.8],"5144105":[87,85,88,12,8.2],"5142709":[91,91,87,12,8.8],"5241658":[66,67,65,9,-0.4],"5144138":[64,63,65,5,-0.1],"5061596":[86,85,86,12,7.7],"5455248":[67,68,64,9,0.1],"5174935":[84,86,74,12,7.9],"5105976":[62,62,61,4,-0.2],"4898256":[74,73,75,12,6.2],"5317320":[72,72,74,11,4.1],"5107288":[78,78,80,11,5.3],"5462756":[85,84,85,11,5.6],"5314705":[84,85,79,11,5.1],"5175802":[73,72,73,11,4.8],"5462758":[82,83,76,10,4.2],"5462754":[78,79,76,9,5.8],"5462753":[75,74,76,11,3.9],"5462752":[69,68,72,10,4.7],"5314704":[74,74,74,7,4.8],"5242546":[69,69,71,11,3.2],"5312069":[74,75,75,11,0.1],"5117583":[83,81,88,11,0.2],"5327884":[85,88,75,11,0.5],"5183294":[78,78,83,11,0.5],"5111629":[88,85,92,10,0.6],"5458685":[70,70,69,5,-0.4],"5327880":[72,73,72,11,0.4],"5312041":[74,75,72,10,1.5],"5458687":[75,77,73,10,0.1],"5458686":[68,68,68,10,-1.0],"5177125":[77,79,73,10,0.9],"5241369":[82,82,79,12,6.0],"5101673":[83,82,83,12,7.2],"4895795":[88,89,84,12,6.9],"5311530":[75,76,72,12,5.6],"5144468":[82,80,85,11,9.3],"5241417":[77,74,85,12,6.8],"5175001":[83,80,86,12,7.0],"5105569":[87,85,89,12,7.9],"4845368":[89,86,92,12,8.2],"4683680":[82,83,77,12,5.3],"5195079":[72,72,71,10,2.3],"5175148":[90,93,77,10,4.0],"4685671":[76,73,83,6,4.0],"5255260":[80,79,82,10,3.3],"5105401":[83,83,80,10,3.7],"5255259":[71,70,73,9,0.9],"5108060":[71,71,72,10,2.7],"4838752":[77,78,72,10,3.4],"5314778":[71,71,70,10,2.2],"5241471":[78,78,77,10,3.4],"5178210":[84,85,77,9,4.0],"4894452":[79,79,80,10,3.3],"5177038":[70,70,72,10,0.1],"5461669":[76,78,74,13,-0.8],"5313955":[80,80,80,13,-0.6],"5312886":[76,76,81,8,-0.1],"5176946":[72,72,72,13,0.2],"5461673":[70,71,70,13,-1.1],"5461670":[72,74,68,13,-0.1],"5461668":[74,74,75,12,-0.4],"5461671":[76,76,77,13,-0.7],"5461666":[76,75,82,13,-0.1],"5144472":[75,76,74,13,-0.0],"5462436":[76,77,75,12,-0.1],"5176137":[73,74,73,13,0.5],"5314331":[75,77,71,6,-4.0],"5241714":[73,74,75,13,0.7],"5177364":[77,77,79,13,0.2],"5462439":[84,80,93,13,1.1],"5462438":[70,70,71,12,-0.2],"5106614":[70,70,70,10,3.7],"5462440":[72,73,70,13,0.4],"5314332":[76,75,82,13,0.7],"5142707":[68,68,67,11,0.2],"4873206":[78,77,84,11,1.1],"5314768":[77,77,81,11,1.4],"5313147":[89,90,83,11,2.1],"5176064":[77,76,82,11,2.3],"5322517":[73,74,72,10,0.2],"5314345":[68,69,67,8,0.2],"5240547":[77,77,78,11,3.0],"5461591":[63,63,65,3,-1.2],"5461590":[65,65,64,4,-1.3],"5461589":[73,73,71,10,3.8],"5314838":[72,72,70,11,1.4],"5101807":[69,70,69,8,-1.4],"5314770":[78,76,83,11,5.7],"5460690":[83,84,78,11,5.5],"5460689":[81,81,81,10,6.5],"5176819":[74,74,73,11,3.5],"5060727":[80,79,82,11,5.3],"5108041":[76,76,76,10,5.3],"5106752":[73,72,74,8,5.3],"5460693":[75,75,76,11,7.1],"5460692":[65,65,67,2,-2.0],"5460691":[67,67,69,4,9.2],"5313904":[69,69,68,10,5.7],"5241871":[70,70,73,11,4.6],"5177698":[72,72,73,10,5.3],"4685648":[67,67,68,7,3.2],"5241333":[79,79,78,7,1.0],"5312059":[84,84,85,11,-0.1],"5255092":[83,85,78,9,0.3],"5241334":[73,73,77,11,-0.8],"4683784":[79,80,80,11,-0.7],"5103584":[73,74,71,10,0.2],"5460108":[73,73,74,11,-0.9],"5313821":[70,71,71,11,-0.8],"5311836":[71,71,71,11,-0.4],"5312342":[78,78,78,11,7.4],"5101846":[73,71,77,11,7.3],"5313164":[84,80,93,11,7.8],"5241470":[89,88,89,11,7.6],"5176780":[94,94,91,11,6.5],"5460050":[67,67,67,7,4.0],"5460049":[84,84,78,11,7.2],"5460048":[77,77,77,11,7.1],"5314570":[63,63,61,4,-2.3],"5313163":[83,83,79,11,7.6],"5239835":[73,71,78,11,5.6],"5177120":[79,80,78,11,0.4],"5458220":[83,84,79,11,0.0],"5239604":[74,73,76,11,-0.1],"5105964":[78,78,83,11,1.0],"5105632":[82,82,85,11,1.3],"5311919":[72,72,72,9,1.6],"5108022":[71,72,70,11,-0.4],"5308465":[65,65,66,5,-1.0],"5061583":[71,70,76,10,1.5],"5458222":[71,71,70,11,-0.6],"5252606":[67,68,65,8,-1.7],"5221332":[78,79,75,11,0.5],"5177716":[90,89,94,10,-0.9],"5240256":[78,79,77,11,-1.0],"5242942":[77,78,74,11,-1.4],"5175370":[90,91,83,9,-0.3],"5107830":[70,69,73,7,-1.7],"5176261":[70,71,70,9,-1.9],"5458454":[68,66,73,11,-2.4],"5458452":[71,72,72,11,-2.0],"5117700":[67,68,60,8,-3.4],"5319553":[81,79,82,9,10.5],"5314766":[70,69,72,8,9.8],"5462532":[76,74,79,9,11.0],"5243344":[82,79,86,9,10.8],"4432638":[74,72,79,6,11.3],"5243346":[72,71,72,8,9.1],"4869785":[74,73,78,9,9.6],"5462531":[75,74,79,9,10.5],"5462529":[74,73,75,8,7.5],"5314764":[83,82,84,9,11.4],"5243343":[69,69,69,9,8.3],"5177579":[72,70,75,9,8.8],"5176415":[73,73,73,7,7.6],"5177217":[68,68,69,12,-1.0],"5174293":[74,73,82,10,-0.2],"5313381":[83,85,79,12,-0.8],"5241618":[82,84,76,12,-0.1],"5240378":[79,77,86,12,-0.6],"5313069":[83,82,86,10,-0.3],"5458811":[74,74,77,12,-0.5],"5458810":[64,64,60,6,-0.9],"5241622":[80,80,82,12,-1.0],"5311969":[93,91,91,13,8.8],"4685682":[75,75,76,12,6.8],"5313030":[92,92,89,13,8.7],"5183875":[89,90,84,13,8.5],"5123978":[68,69,68,8,2.0],"5175014":[72,73,69,12,4.5],"5105421":[71,71,69,12,6.3],"5311847":[68,69,68,9,4.3],"5210403":[90,88,91,13,8.4],"5189814":[88,88,84,13,9.1],"5176317":[82,81,87,11,3.1],"5313374":[82,82,84,11,1.5],"5313914":[87,87,88,11,3.2],"5242268":[77,79,72,11,2.5],"5241336":[92,93,89,11,2.7],"5117524":[68,69,68,9,3.0],"5461307":[76,78,71,11,0.3],"5313915":[77,77,77,11,2.3],"5313913":[73,73,72,10,3.1],"5210823":[65,65,65,8,-0.3],"5176451":[73,73,72,10,2.6],"5313096":[81,80,86,11,0.8],"5142610":[85,84,86,11,1.2],"5311833":[86,89,74,10,1.7],"5142584":[81,81,83,11,1.0],"5101650":[79,80,77,11,0.8],"5241489":[73,72,76,11,0.7],"5460913":[74,76,69,11,0.7],"5314190":[69,68,70,11,1.0],"5241759":[75,77,73,11,0.9],"5454840":[75,74,77,11,8.7],"4848637":[91,91,87,11,10.7],"5101849":[98,95,98,10,10.4],"5314511":[79,78,78,11,9.9],"5060705":[88,88,81,11,9.6],"5101820":[79,76,87,11,8.6],"4685664":[73,73,72,11,7.2],"4711400":[73,72,75,11,8.2],"5295636":[80,80,77,11,8.6],"4873183":[82,82,77,9,10.2],"4873202":[80,82,76,10,0.7],"5314822":[69,70,66,10,-1.5],"5241380":[88,88,89,10,1.2],"5241264":[84,81,90,10,0.9],"5105495":[76,74,84,10,1.3],"5458711":[63,63,66,4,-0.5],"5458708":[71,69,77,10,1.2],"5458707":[68,68,70,6,0.2],"5241382":[72,72,73,10,1.5],"5241377":[67,66,69,9,0.2],"5243016":[70,72,67,10,2.2],"5176399":[70,70,71,10,-1.4],"5175808":[71,71,70,9,2.4],"4895790":[86,86,83,9,4.1],"5458667":[81,82,76,11,4.3],"5176635":[84,86,79,11,3.7],"5107563":[81,80,85,11,4.0],"5458669":[77,78,71,11,2.6],"5176233":[67,66,69,5,3.6],"5458670":[75,76,72,11,5.3],"5312979":[73,72,77,11,3.5],"5461304":[81,82,81,12,-2.5],"5317275":[66,67,64,9,-0.8],"5461301":[80,81,78,4,0.9],"5176224":[78,80,77,11,-5.5],"4592477":[67,65,70,9,1.7],"5461305":[68,69,68,11,-4.4],"5461300":[74,76,72,12,-3.0],"5461302":[71,72,72,12,-4.1],"5461299":[64,64,61,5,-2.1],"5323248":[81,81,84,12,-2.5],"5317273":[69,69,73,12,-3.8],"5176278":[72,72,73,11,-5.5],"5460751":[73,73,74,11,-2.0],"5118224":[81,83,78,11,-0.6],"5313213":[73,73,76,11,-1.6],"5241748":[84,87,75,10,-0.4],"5144391":[77,78,76,11,-0.4],"5460750":[73,73,73,11,0.5],"5460749":[67,68,68,6,-4.5],"5313294":[74,75,73,11,-1.0],"5311580":[71,72,68,11,-2.3],"5247674":[65,64,68,9,-2.7],"5314593":[82,86,71,11,0.2],"5462742":[89,92,74,11,-0.1],"5314587":[77,77,77,11,-1.2],"5247636":[75,77,75,11,-0.6],"5105539":[75,73,85,11,-0.4],"5314703":[78,79,75,11,0.8],"5311865":[70,68,76,11,-2.1],"5196935":[72,72,74,8,0.5],"5462741":[73,75,69,11,1.0],"5314586":[75,75,78,11,0.6],"5179086":[73,75,69,11,-1.0],"5313358":[84,85,78,14,3.0],"5095063":[79,79,80,14,3.0],"5313360":[80,79,83,14,4.0],"5313361":[80,79,82,14,1.9],"5176728":[76,76,78,13,1.0],"5460832":[68,69,68,10,1.1],"5210859":[70,71,68,13,0.1],"4895782":[76,76,74,14,2.5],"5314574":[77,76,78,14,3.6],"5313359":[72,73,68,14,2.1],"5242121":[81,80,84,14,4.9],"5196919":[73,74,70,14,3.6],"5108093":[86,85,83,12,10.3],"5101660":[82,78,89,10,10.9],"5060700":[90,87,95,12,10.1],"4873093":[92,94,84,12,9.7],"4873086":[93,92,89,12,9.7],"5242573":[75,75,74,12,6.1],"5239109":[80,80,77,12,7.3],"5177707":[79,79,77,12,7.2],"5105486":[85,84,84,11,8.6],"5313732":[77,77,78,12,2.5],"5313731":[73,73,74,11,2.2],"5257959":[75,74,79,12,1.8],"5240756":[76,75,81,12,1.2],"5174860":[75,75,78,10,2.8],"5313592":[82,82,79,11,0.9],"5176686":[75,75,79,12,0.7],"5459386":[62,62,62,2,-0.7],"5459383":[61,61,64,2,0.8],"5459382":[66,66,69,11,-0.6],"5459381":[62,63,62,2,-0.7],"5314521":[72,71,78,13,-2.2],"5242959":[80,81,79,13,-1.1],"5176091":[75,77,75,12,-4.4],"5176086":[72,73,73,13,-1.1],"5176084":[75,74,81,11,0.0],"5459522":[67,67,68,10,0.8],"5459518":[72,71,77,13,-0.6],"5242961":[67,68,66,6,-1.9],"5459527":[69,69,74,12,-1.7],"5459519":[71,71,74,12,0.7],"5459516":[66,66,66,5,0.4],"5313189":[81,81,82,14,1.6],"5457859":[76,77,73,14,2.1],"5457858":[75,76,74,13,2.4],"5242911":[77,75,86,14,2.9],"5176566":[73,73,75,14,2.3],"5457864":[68,67,70,8,4.3],"5457861":[68,68,70,12,2.8],"5457857":[69,67,72,12,3.0],"5107238":[75,75,76,10,2.4],"5457863":[67,67,65,6,0.3],"5457860":[74,74,75,14,3.0],"5240749":[69,69,71,7,3.0],"4888718":[72,71,73,14,1.4],"4873203":[87,87,84,11,8.0],"5311843":[88,87,84,11,6.9],"5311842":[82,81,80,11,7.8],"5241366":[90,88,93,11,8.7],"5176280":[83,84,77,11,8.3],"5311841":[72,72,69,7,3.2],"5241367":[70,71,69,6,0.8],"5176283":[76,76,74,11,5.4],"5326291":[74,76,70,11,4.0],"5313853":[79,80,74,11,6.0],"5311840":[70,70,70,11,5.2],"5308447":[67,68,67,6,0.5],"5239551":[63,64,61,3,-0.8],"5311896":[98,97,95,10,12.4],"5174954":[99,99,99,11,11.8],"5144097":[82,81,79,11,11.7],"5142722":[98,96,98,11,11.9],"5101766":[84,84,82,11,11.9],"5455669":[76,77,73,11,8.8],"5176324":[72,72,72,9,8.5],"5142719":[75,74,76,11,8.3],"5176732":[88,86,92,10,6.3],"5345015":[82,78,90,10,6.2],"5319273":[76,76,77,10,6.4],"5176314":[78,75,86,10,6.2],"4873089":[88,88,84,10,7.0],"5313206":[82,81,83,10,6.9],"4894465":[83,84,79,10,5.0],"5176361":[85,84,84,10,4.8],"5239784":[80,79,81,10,5.9],"5105604":[81,82,77,10,5.7],"5460774":[81,83,78,10,-0.2],"5460771":[80,80,80,11,-1.4],"5460776":[80,79,85,10,-1.4],"5126036":[81,83,79,11,-4.3],"5105618":[88,89,85,11,-1.3],"5460773":[68,69,68,10,-2.5],"5246878":[69,70,66,6,1.0],"5460778":[70,69,72,11,-1.7],"5460777":[77,79,74,10,-1.0],"5313127":[77,78,76,11,-0.4],"5243012":[70,70,71,10,-0.2],"5315579":[83,85,76,11,-1.3],"5143304":[78,78,82,11,-0.7],"4872744":[74,74,78,11,-0.9],"5175011":[90,93,84,11,-0.3],"5101672":[86,88,78,10,0.2],"5460817":[66,66,60,7,-1.6],"5311993":[73,73,72,11,-0.0],"5237588":[70,71,68,9,-2.1],"5144541":[66,66,66,6,-1.4],"5460816":[68,69,60,11,-3.0],"5313124":[63,63,61,4,-0.4],"5175069":[79,80,79,11,-0.5],"5101799":[84,86,77,11,-0.5],"5313153":[84,84,84,13,3.1],"5239786":[78,79,78,13,3.8],"5314193":[77,79,73,13,3.2],"5239822":[79,82,74,13,3.2],"4895743":[83,82,87,12,1.9],"5210970":[71,70,72,13,1.9],"5107225":[68,68,66,7,0.5],"5457833":[70,71,69,12,2.2],"5144471":[77,78,76,13,3.0],"5183975":[79,76,90,10,1.9],"5176426":[80,81,79,10,1.3],"5101843":[82,83,81,10,1.0],"5093250":[82,82,83,10,1.5],"5041934":[71,71,72,10,0.4],"5459579":[60,60,64,8,-0.6],"5313356":[70,70,71,10,-0.1],"5309817":[76,77,73,10,0.8],"5459578":[68,68,68,8,1.4],"5174618":[65,65,62,10,0.6],"5314322":[79,77,87,11,1.7],"5314319":[87,85,89,12,1.0],"5314321":[71,70,79,11,0.2],"5461350":[74,75,73,12,0.8],"5177700":[73,73,74,12,1.0],"5461353":[71,72,70,12,0.3],"5461352":[68,68,66,11,-2.3],"5314310":[75,76,73,12,1.1],"5108121":[70,71,67,8,-2.8],"5243230":[84,87,79,12,-4.2],"5107345":[79,82,74,12,-4.4],"5314508":[76,78,75,12,-4.4],"5151855":[76,79,72,11,-4.1],"4896557":[77,80,72,12,-4.1],"5107368":[70,70,70,11,-3.0],"4683763":[73,73,75,12,-4.2],"5461431":[78,81,71,12,-4.8],"5461429":[72,75,69,11,-4.8],"5314510":[69,69,72,4,-3.2],"5243049":[69,69,70,9,-2.9],"5242945":[72,71,80,11,-1.1],"5242944":[74,75,75,9,0.5],"5461193":[80,80,83,11,-1.3],"5461192":[72,73,73,10,-1.2],"5252055":[70,70,71,8,0.6],"5314483":[69,70,67,11,0.2],"5313180":[69,69,71,8,-0.4],"5461195":[74,76,74,11,-1.9],"5461191":[77,78,76,11,-2.0],"5314377":[83,84,79,10,-1.6],"5239711":[81,84,78,11,-2.0],"5176464":[75,77,75,11,-1.3],"5106727":[79,83,74,11,-1.7],"4848629":[78,79,82,10,-4.5],"5458225":[76,75,82,11,-1.0],"5311869":[73,73,72,10,-1.6],"5311868":[67,68,67,11,-1.7],"5308006":[70,71,68,11,-3.4],"5254325":[68,69,69,8,-4.9],"5317687":[68,69,66,6,-1.1],"5108719":[75,76,76,11,-2.3],"5070505":[77,76,83,11,-2.7],"5458624":[75,77,73,12,-1.7],"5174637":[78,81,75,12,-2.4],"5107223":[81,80,85,12,-2.3],"5458623":[69,70,71,12,-1.9],"5327881":[65,66,61,4,-0.9],"5254179":[65,63,67,4,1.0],"5239830":[71,71,73,10,-1.5],"5458625":[69,69,68,12,-2.2],"4858612":[71,72,72,12,-2.5],"5458622":[62,62,64,2,-0.6],"5458621":[64,65,62,6,-0.1],"5263625":[81,84,76,12,-2.3],"5317337":[73,73,73,10,-1.4],"5317336":[73,73,75,10,0.7],"5144547":[71,72,72,10,-0.6],"5317332":[74,74,76,10,-0.9],"5179095":[78,79,79,9,-1.7],"5460731":[73,74,72,11,-1.9],"5460730":[67,67,67,10,-0.3],"5460728":[70,70,72,8,-1.7],"5317333":[72,72,74,10,0.0],"5460726":[69,67,72,9,1.8],"5243378":[74,75,76,11,-0.7],"5460727":[73,73,75,10,-0.5],"5188800":[69,70,66,9,-0.0],"5177733":[65,64,67,10,0.0],"5312429":[77,76,76,12,7.7],"5181536":[74,74,74,13,5.6],"5313920":[77,75,83,13,6.8],"5241842":[82,82,80,13,7.0],"5176223":[78,78,78,12,5.0],"5463675":[66,66,66,6,1.7],"5463670":[79,80,77,12,4.6],"5317318":[71,70,71,10,9.4],"5243192":[80,79,82,13,6.0],"5313447":[73,74,70,11,4.5],"5177742":[73,74,71,8,4.7],"5458397":[79,78,82,12,4.1],"5458395":[74,73,76,12,5.1],"5314634":[82,83,80,12,5.1],"5314641":[85,87,78,12,4.8],"5241906":[81,80,86,12,4.4],"5458394":[70,69,71,12,4.8],"5239762":[70,70,69,9,3.8],"5060690":[74,74,72,10,6.3],"5205881":[70,69,72,9,4.0],"5458396":[65,65,65,5,0.5],"5255669":[68,69,67,8,0.2],"5243266":[67,67,67,9,2.9],"5107089":[76,77,71,11,5.8],"5313277":[78,78,77,10,6.4],"5312977":[70,70,71,9,3.3],"5242603":[82,79,89,10,6.6],"5313667":[79,80,78,10,7.1],"5241251":[86,86,81,10,6.7],"5222141":[68,67,71,8,3.1],"5105656":[75,74,79,9,6.0],"5460052":[70,69,71,8,3.3],"5460051":[65,65,65,8,1.0],"5314526":[70,70,70,8,6.2],"5310562":[61,61,63,2,1.1],"5242601":[71,72,70,10,4.7],"4565207":[80,80,77,10,6.6],"5175655":[85,83,89,11,0.6],"5456895":[73,74,74,12,0.3],"5456892":[84,85,81,12,-0.5],"5456891":[77,78,74,12,0.3],"5264646":[71,71,72,4,3.7],"5179284":[70,71,69,7,-4.0],"5316315":[78,80,72,11,2.8],"5181250":[83,82,85,10,6.0],"5105857":[95,95,93,10,5.6],"5107508":[79,79,79,11,4.5],"5041945":[74,74,74,11,4.8],"4433512":[80,80,80,11,5.1],"5125176":[74,73,76,11,4.9],"5106701":[69,69,70,10,3.9],"5314472":[88,89,77,11,4.9],"4710354":[83,85,75,11,5.5],"5459324":[74,72,80,12,-0.6],"5311760":[78,80,74,12,-0.8],"5313721":[73,74,73,12,-1.6],"5176937":[84,84,82,12,-1.4],"5106785":[71,71,71,12,-1.3],"5459325":[67,66,67,9,-1.3],"5459321":[76,77,76,11,-4.6],"5459320":[73,75,70,11,-0.2],"5459319":[68,68,70,12,-1.0],"5242116":[72,71,76,9,-1.0],"5241687":[71,73,68,9,-0.1],"5462446":[79,76,89,7,0.7],"5462443":[72,73,70,13,0.6],"5462445":[82,85,74,13,2.6],"5462441":[74,74,73,13,2.8],"5177370":[75,74,79,13,2.5],"5462444":[73,73,71,13,1.5],"5236226":[68,69,67,10,3.0],"5144381":[80,80,80,13,3.1],"5462442":[83,82,84,12,2.9],"5314338":[76,76,75,13,2.1],"5174614":[71,71,73,5,2.8],"5314723":[73,74,71,11,-0.2],"5243219":[78,80,76,11,0.5],"5243095":[88,88,87,11,0.8],"5144503":[83,82,86,10,0.6],"5106846":[77,77,80,11,0.4],"5313326":[67,67,69,4,-0.1],"5313325":[79,81,75,11,-0.2],"5242935":[72,73,71,10,-0.1],"5242936":[79,79,82,10,1.7],"5108090":[71,70,74,11,-0.4],"5184753":[84,84,84,10,1.2],"5313007":[82,84,79,10,1.0],"5241931":[81,80,84,10,1.1],"5176518":[85,85,85,10,0.7],"4897677":[66,64,70,10,0.7],"5458679":[64,64,64,3,-2.2],"5458678":[67,67,67,9,-1.5],"5313010":[66,67,67,6,-1.3],"5254329":[77,74,89,10,0.0],"5313009":[71,72,68,10,-1.2],"5313008":[65,65,67,3,-3.5],"5308007":[75,75,77,10,0.2],"5254330":[69,69,66,9,-0.2],"5241932":[63,63,62,3,-0.7],"5241929":[75,76,71,10,0.0],"5461432":[65,65,62,3,-2.8],"5461430":[63,63,64,3,-1.0],"5460720":[89,87,93,10,4.3],"5460717":[83,83,81,10,4.3],"5242606":[74,73,76,10,3.4],"5460719":[75,74,78,10,3.7],"5108925":[85,85,82,9,4.3],"5460724":[71,70,74,7,5.0],"5460723":[75,75,75,10,4.0],"5460722":[69,69,69,9,3.7],"5119094":[70,71,69,9,1.8],"5095155":[85,85,84,11,5.5],"4873187":[77,76,80,11,5.3],"4870569":[70,71,70,4,-4.1],"5238221":[78,80,71,9,5.4],"5106285":[84,85,79,11,5.3],"5280903":[70,69,70,11,3.9],"5101844":[78,75,85,11,6.5],"5144557":[71,72,71,10,3.0],"5105552":[83,82,84,11,5.1],"4838703":[69,69,69,5,3.7],"5312177":[79,78,84,13,2.7],"5243264":[77,76,78,13,6.6],"5175676":[84,84,84,13,4.3],"5460973":[73,74,73,13,3.9],"5239715":[76,77,74,13,1.1],"5460975":[70,70,70,8,5.0],"5460974":[73,72,74,9,5.4],"5314372":[74,73,77,13,5.5],"5242401":[69,69,71,13,1.8],"5242118":[73,74,74,12,-0.7],"5174976":[78,77,79,12,4.6],"5455047":[77,77,78,11,4.2],"5455051":[75,75,78,11,2.4],"5455046":[78,77,81,11,2.9],"5315578":[76,76,77,11,5.1],"5106806":[85,86,80,11,3.2],"5455052":[70,69,73,10,4.2],"5455050":[71,71,69,9,6.6],"5313195":[67,66,70,9,0.0],"5314625":[73,73,72,11,3.8],"5175675":[69,68,70,11,6.7],"5108150":[79,78,79,11,5.8],"5164558":[78,77,77,11,7.0],"5061591":[82,83,77,11,8.5],"5313560":[87,88,80,11,9.4],"5176241":[95,95,92,11,9.4],"5144380":[83,82,84,11,9.2],"5309402":[72,73,69,10,3.9],"5105577":[82,81,80,10,8.8],"5105580":[84,82,85,10,9.8],"5142717":[81,80,83,11,8.3],"5101788":[82,81,84,11,8.2],"4894445":[89,88,87,11,8.4],"5311903":[83,82,86,11,7.4],"5196913":[91,89,94,11,8.3],"5107169":[89,89,82,11,7.4],"5041942":[81,80,84,10,8.4],"5167829":[80,79,81,10,7.5],"5105448":[80,80,77,9,7.0],"5458832":[83,84,76,11,7.0],"5314567":[78,77,81,12,7.8],"5313075":[76,75,78,12,8.7],"5175027":[82,80,85,12,7.3],"5313080":[74,73,73,12,7.6],"4845370":[85,86,81,12,8.7],"5313154":[68,67,69,5,7.3],"5462726":[70,69,70,9,8.9],"5462725":[60,61,63,1,-0.0],"5462724":[62,62,64,2,-0.0],"5314456":[78,78,78,12,8.8],"5313077":[60,61,63,1,-0.0],"4433257":[82,80,84,12,8.6],"5239519":[80,79,88,5,0.0],"5142326":[85,84,87,8,-0.0],"5105426":[75,76,77,10,-1.4],"5188024":[79,80,76,9,-1.7],"4897982":[82,82,84,10,-1.2],"5177696":[79,81,77,10,-1.9],"5144130":[73,72,79,8,-3.6],"5461314":[60,60,67,8,-3.2],"5461311":[61,61,61,3,-1.7],"5332173":[67,67,66,3,-2.7],"5177731":[73,74,75,10,-1.9],"5107841":[71,71,71,6,-0.3],"5060688":[88,88,86,12,2.1],"5314477":[81,82,79,12,1.8],"5254316":[80,80,83,12,1.6],"5176395":[85,82,90,12,2.0],"5173445":[87,88,81,12,1.9],"5458281":[72,73,70,12,1.5],"5106702":[77,78,73,12,1.0],"5311870":[63,63,65,2,-1.2],"5458282":[72,71,74,11,2.5],"5254321":[68,67,69,10,0.0],"5254319":[63,63,62,3,-1.7],"5239672":[61,62,61,2,-1.1],"5174628":[71,73,69,12,1.4],"5313071":[67,67,68,6,-1.6],"5176755":[82,83,79,8,0.2],"5175842":[77,78,74,11,0.7],"4884255":[80,80,83,11,0.7],"4869784":[87,87,85,11,0.9],"5313291":[75,75,75,10,1.1],"5240407":[73,73,77,11,-0.4],"4897258":[71,71,72,11,0.4],"5458747":[75,74,76,11,1.3],"5327882":[65,65,67,3,-1.0],"5254181":[65,65,60,5,-1.4],"5106739":[73,75,66,10,0.2],"4684720":[78,81,73,11,1.0],"5311748":[76,74,81,10,8.3],"4685683":[80,78,87,10,5.9],"5241312":[83,82,80,10,5.8],"5106279":[80,76,92,10,5.9],"4845369":[94,94,90,10,7.5],"5242991":[74,73,75,10,5.8],"5462453":[72,73,72,6,3.0],"5462451":[68,67,69,5,2.5],"5314354":[85,84,86,10,7.5],"5314206":[61,60,65,6,-1.6],"5242987":[68,68,69,7,1.0],"5105524":[68,68,68,7,1.4],"4898230":[83,84,80,11,3.6],"4895793":[88,87,88,11,2.3],"5313548":[88,89,81,11,3.7],"4845365":[88,90,80,11,3.4],"4684164":[80,79,82,11,3.0],"5458738":[66,65,68,5,-0.6],"5239643":[65,64,65,6,1.4],"5184448":[63,63,63,4,-0.4],"5311848":[71,70,74,11,1.7],"5458737":[64,64,62,4,-1.0],"5351301":[64,64,65,7,-2.3],"5327118":[63,63,64,4,-0.5],"5312188":[76,76,76,11,1.5],"5241690":[79,79,77,11,2.6],"5458840":[73,73,75,12,0.4],"5105686":[74,74,76,12,-1.6],"5458837":[76,78,74,12,-0.1],"5243243":[71,71,77,12,-1.3],"5186457":[87,88,79,11,0.6],"5458838":[70,70,73,4,-7.2],"5458835":[73,72,75,10,1.4],"5314637":[64,65,65,5,-5.4],"5458842":[69,69,72,12,-0.2],"5458839":[65,66,61,4,-3.8],"5458836":[73,75,68,10,-2.8],"5182851":[68,69,67,6,-5.6],"4895744":[74,74,73,10,0.5],"5457695":[74,75,71,13,2.9],"5314320":[85,83,90,13,2.8],"5248298":[75,77,72,9,1.7],"5196957":[75,76,74,13,2.3],"4702741":[79,78,83,12,3.5],"5457694":[68,68,69,11,-0.1],"5457693":[72,71,74,11,5.8],"5210980":[68,67,70,13,2.7],"5174670":[81,81,81,12,2.4],"5313076":[71,71,74,11,2.5],"5455027":[70,70,72,10,-1.8],"5314854":[78,79,78,10,-3.6],"5455029":[76,77,77,10,-2.4],"5242619":[78,79,80,10,-3.3],"5174630":[72,72,77,10,-2.4],"5455032":[73,73,73,8,0.5],"5279252":[70,71,69,10,-2.7],"5455031":[60,60,62,10,-2.5],"5455028":[68,66,72,10,-1.0],"5455026":[60,60,61,9,-2.0],"5458658":[71,72,70,9,2.4],"5175050":[70,71,71,10,0.3],"5458652":[87,88,83,10,0.4],"5314832":[74,75,74,10,0.3],"4897775":[75,78,71,10,0.4],"5458657":[72,73,70,10,2.0],"5314831":[73,73,73,8,-0.6],"5458654":[75,75,78,10,1.2],"5239612":[78,78,80,10,0.2],"5314209":[82,83,78,11,2.3],"5313848":[75,74,81,11,2.8],"5313845":[86,88,83,11,1.5],"5239839":[77,79,76,11,1.2],"5176833":[78,77,82,11,1.0],"5460136":[65,65,60,6,-1.6],"5313846":[74,74,73,8,1.9],"5460138":[86,86,85,11,1.8],"5144572":[88,86,89,11,7.6],"5041958":[87,83,94,11,7.7],"5142715":[88,88,83,11,8.0],"5037881":[83,80,88,11,7.1],"4685654":[78,78,80,11,8.5],"5105455":[75,75,72,10,8.1],"5041949":[88,89,81,11,8.9],"4433285":[83,83,82,10,6.7],"5179094":[81,79,83,12,6.6],"5144545":[72,71,73,12,7.9],"5313674":[84,84,81,9,5.8],"5243035":[78,77,78,12,7.9],"5240016":[90,90,85,11,8.7],"5314618":[75,74,75,10,10.5],"5239776":[77,78,74,12,6.0],"5105532":[75,74,76,12,8.1],"5465507":[69,69,68,9,3.3],"5465506":[67,68,61,7,-0.9],"5465505":[68,68,68,9,2.8],"5327891":[81,79,85,12,9.4],"5313678":[80,79,81,11,9.1],"5174657":[92,89,95,11,11.2],"5080489":[94,94,88,11,11.5],"5174971":[89,87,89,11,10.6],"5238195":[80,78,84,5,13.4],"5105527":[87,88,78,11,11.3],"5454825":[66,66,65,5,-0.5],"5454824":[71,71,71,8,9.0],"5309289":[73,73,75,7,6.3],"5238201":[62,62,64,3,-0.8],"5238200":[86,87,78,11,10.1],"5175405":[65,65,63,3,-0.9],"5144372":[79,79,75,11,9.7],"5108014":[66,66,61,6,-0.9],"5041948":[77,78,72,8,3.9],"5313112":[83,82,86,12,4.3],"5242125":[81,81,81,12,4.4],"5175374":[81,81,82,12,4.4],"5313110":[75,75,76,12,3.9],"4906817":[63,61,67,1,3.2],"5455813":[69,68,69,10,3.8],"5319514":[71,72,69,9,4.0],"5313113":[72,72,72,9,1.5],"5466535":[73,73,73,12,4.6],"5455816":[75,76,72,12,3.6],"5455814":[81,81,80,12,3.7],"5179286":[76,76,78,11,4.7],"5107191":[69,69,69,10,2.8],"5313754":[78,78,78,11,1.1],"5240758":[76,78,71,11,2.1],"5313752":[92,93,86,11,1.5],"5313751":[80,81,79,11,1.2],"5177137":[84,84,85,11,1.6],"5461252":[61,61,61,3,-0.7],"5313757":[70,70,70,10,0.6],"5174855":[75,75,77,11,1.1],"5461253":[65,66,61,4,-2.0],"5461251":[64,64,61,3,-0.7],"5461250":[68,68,67,11,-0.0],"5176200":[70,70,67,9,0.8],"5117606":[78,77,82,11,1.1],"5315585":[82,82,82,11,7.9],"5105823":[89,90,83,11,8.7],"5176039":[83,84,79,11,8.3],"5144378":[76,75,79,11,6.9],"4683777":[88,86,89,10,7.6],"5210434":[78,77,77,11,7.5],"5144526":[65,64,66,8,1.7],"5106286":[72,71,71,11,7.0],"5142725":[81,81,79,11,8.0],"5101648":[74,72,78,11,8.6],"5313925":[89,88,89,10,5.1],"5241260":[90,88,96,10,5.4],"5314460":[86,87,81,10,5.1],"5313924":[84,85,80,10,5.4],"5176251":[87,88,82,10,5.9],"5460827":[73,72,75,10,3.6],"5460825":[71,70,73,9,3.3],"5460823":[69,68,70,10,1.8],"5309818":[67,67,67,7,2.9],"5240883":[78,78,78,10,4.1],"5313449":[75,76,77,11,0.9],"5174617":[77,75,85,10,2.9],"5456890":[72,73,70,9,-1.8],"5241314":[80,80,81,11,1.4],"5174565":[83,82,83,11,2.0],"5461020":[72,72,74,11,1.0],"5314203":[75,77,72,11,1.5],"4895742":[76,77,76,11,0.7],"5174978":[68,68,68,8,-0.2],"5108050":[78,78,75,11,-0.0],"5101825":[66,65,69,4,-2.2],"5461022":[72,70,76,10,2.8],"5461021":[76,77,74,11,0.3],"5313186":[84,86,78,9,2.0],"5313917":[80,79,84,12,3.5],"4869766":[80,79,83,11,4.6],"5240271":[80,83,74,12,0.9],"5176082":[84,84,82,12,3.1],"4683768":[80,82,77,12,3.1],"5460612":[66,66,66,3,5.7],"5241533":[69,69,69,10,6.1],"5177705":[70,69,73,10,3.0],"5144131":[71,70,75,12,0.9],"5460610":[68,66,72,11,3.1],"5312341":[66,65,69,6,3.5],"5239618":[76,76,77,11,1.4],"5176765":[87,87,84,11,1.9],"5254171":[82,82,83,11,1.9],"5190926":[77,76,79,11,2.0],"5176734":[83,82,84,11,2.6],"5311956":[71,71,69,11,0.5],"5105795":[73,73,72,11,1.6],"5327866":[72,73,72,11,-1.8],"5174319":[71,69,78,11,2.7],"4711262":[77,79,71,8,2.2],"5459441":[87,88,82,11,7.0],"5241642":[79,78,81,9,6.2],"5143607":[84,81,89,11,6.8],"5171788":[91,90,92,11,6.4],"5107876":[87,87,83,11,6.7],"5252599":[78,77,83,10,6.9],"5459440":[78,79,73,11,5.7],"5327786":[69,69,69,11,4.8],"5236221":[76,77,75,11,4.7],"5240935":[90,91,86,11,3.3],"5185444":[89,89,86,11,3.9],"5313902":[85,85,84,11,4.0],"5241229":[81,83,74,10,4.0],"5107273":[86,88,80,11,3.6],"5242812":[70,70,71,8,1.5],"5117627":[74,74,76,11,3.5],"4873196":[69,68,70,10,2.9],"5191013":[71,71,72,11,0.6],"5177111":[78,78,80,12,-0.6],"5455005":[74,74,78,12,-1.4],"5311735":[84,84,85,10,-6.0],"5311733":[71,69,78,12,-2.8],"5311732":[74,75,78,12,-2.0],"5331072":[67,67,67,10,1.9],"5241486":[64,60,69,10,-4.2],"4873160":[74,75,73,12,-0.0],"5455006":[71,72,71,9,-3.6],"5455004":[71,72,71,10,-4.8],"5243379":[76,77,74,9,2.1],"5459258":[75,76,73,8,3.6],"5241408":[91,93,85,12,2.0],"5187515":[72,72,70,9,1.8],"5176815":[88,89,82,12,2.2],"5459261":[77,77,78,10,3.4],"5314340":[69,69,70,8,-2.3],"5459259":[71,71,70,9,3.7],"5459255":[74,73,77,11,2.8],"5314750":[76,78,72,11,2.2],"5241634":[73,72,75,12,2.5],"5311967":[86,84,87,12,6.7],"5101676":[87,86,88,12,7.3],"5241415":[83,83,81,12,6.3],"5196920":[82,79,88,12,7.5],"5144086":[84,83,84,12,6.8],"5240527":[79,78,83,12,4.0],"5459458":[71,71,70,11,3.3],"5248300":[70,70,70,12,2.6],"5061595":[78,78,75,12,5.9],"5281998":[69,69,69,8,0.1],"5107070":[83,85,74,11,7.3],"5462486":[85,84,88,11,1.5],"5313193":[71,70,74,11,-0.7],"5176299":[80,82,75,11,2.1],"5462487":[82,83,80,11,2.3],"4838705":[76,77,76,11,2.6],"5105613":[87,86,85,9,2.8],"5462485":[66,66,66,10,1.7],"5176173":[72,73,70,4,-1.8],"5176133":[72,73,74,7,-1.4],"5313565":[80,79,84,12,4.0],"5314453":[83,85,75,12,4.5],"5314452":[76,74,84,12,5.6],"5243208":[81,81,81,12,4.1],"5176208":[75,75,78,11,0.3],"5327909":[72,71,77,12,3.7],"5459808":[79,78,83,11,5.6],"5327910":[69,69,68,7,4.7],"5243080":[73,72,75,12,4.7],"5176342":[79,79,76,12,4.1],"5239652":[79,77,88,12,0.4],"5459643":[83,84,80,11,-3.0],"5459642":[81,82,79,12,-1.2],"5242568":[83,84,79,12,-0.7],"5239783":[89,92,78,11,1.1],"5459647":[68,67,71,11,-0.7],"5331274":[67,66,69,8,-0.2],"5177607":[74,72,82,12,-0.2],"5312386":[74,74,73,11,-0.1],"5241609":[80,81,78,12,0.2],"5313542":[80,81,77,12,0.5],"5241247":[81,81,82,12,0.7],"5242992":[72,73,71,3,-1.0],"5175677":[77,76,82,12,1.0],"5174622":[81,83,77,12,0.2],"5459894":[64,65,61,4,-1.5],"5174639":[77,76,79,10,1.8],"5313544":[66,66,65,6,-2.2],"5459897":[69,70,67,5,1.2],"5459896":[68,68,69,7,0.4],"5459895":[72,74,69,12,-0.4],"5313720":[77,77,77,12,-0.3],"5312451":[77,78,75,12,1.5],"5461721":[74,73,76,8,10.8],"5242119":[72,71,74,10,9.0],"5461722":[72,72,72,9,11.0],"5175174":[79,78,78,10,11.7],"5108073":[80,79,78,9,11.8],"5313402":[79,78,80,10,10.5],"5243370":[68,68,69,4,7.7],"5238209":[71,71,70,9,11.9],"5461725":[78,77,79,10,9.5],"5461724":[75,72,81,10,10.9],"5461723":[75,75,74,10,13.2],"5461720":[69,69,70,10,8.3],"5314858":[77,75,82,10,12.3],"5313921":[77,76,77,10,11.1],"5312455":[80,79,75,10,12.8],"5176803":[78,76,81,10,10.9],"5281369":[83,82,84,11,7.9],"5226071":[93,91,90,11,7.7],"5217196":[81,80,80,11,6.6],"5108062":[86,87,81,11,7.4],"5106254":[84,81,89,11,7.5],"5326116":[62,62,61,3,-1.0],"5106266":[74,74,74,11,4.3],"5101856":[65,65,61,5,-2.3],"5079838":[84,80,90,11,6.5],"5311915":[62,62,64,2,-0.2],"5241360":[77,76,78,11,7.2],"5210825":[64,64,64,3,-1.0],"4838704":[79,78,80,10,8.1],"5320720":[68,67,71,12,7.3],"5177281":[79,75,88,14,7.5],"5314177":[71,70,76,14,6.0],"5459600":[86,84,89,13,6.1],"5241317":[75,75,78,13,6.3],"5459605":[69,68,72,13,7.0],"5459601":[66,66,67,11,3.9],"5324366":[71,70,72,14,5.0],"5317692":[64,64,64,4,2.0],"5241664":[70,71,70,12,0.1],"5459604":[72,71,76,14,5.8],"5459602":[64,64,62,7,1.4],"5181474":[70,70,69,12,3.8],"5177342":[83,83,79,13,5.6],"5312654":[77,79,78,7,-6.1],"5243056":[71,72,72,11,-1.2],"5312655":[71,72,74,11,-3.9],"5248487":[81,83,78,11,-2.5],"5242403":[72,73,73,10,-5.3],"5460903":[64,64,66,2,-1.2],"5460902":[66,66,66,5,-1.3],"5460901":[61,61,61,2,-1.2],"5312657":[68,70,61,11,-4.6],"5460900":[60,60,62,8,0.2],"5460899":[67,67,67,5,-4.7],"5460898":[72,71,78,11,-2.1],"5312656":[76,76,78,9,-0.5],"5241698":[72,71,79,11,-1.3],"5241697":[67,68,60,8,-2.4],"5461417":[74,73,79,4,11.1],"5108720":[85,83,85,11,10.8],"5102797":[79,77,85,11,11.3],"5461414":[74,73,74,10,9.7],"5174619":[78,78,78,11,11.9],"5461415":[69,69,71,9,5.9],"5242925":[79,78,82,11,11.8],"5241720":[79,77,84,11,10.6],"5461416":[70,69,73,8,8.6],"5243021":[81,78,89,11,11.3],"5239544":[74,72,80,11,9.9],"5313714":[86,85,89,12,1.3],"5241592":[79,78,83,12,2.0],"5183925":[84,86,78,12,1.7],"5174288":[89,86,95,11,2.3],"4683782":[75,75,76,12,1.2],"5456888":[67,68,66,7,-1.2],"5314736":[74,75,69,12,0.4],"5313503":[67,67,68,5,-2.4],"5176187":[74,73,79,12,0.9],"4432182":[79,79,80,11,-1.1],"5456889":[66,67,67,3,-1.9],"5313505":[62,62,61,3,-1.5],"5308418":[72,73,69,11,-3.0],"5241597":[61,62,61,2,-1.3],"5174957":[74,75,72,12,-0.1],"5174585":[65,65,66,2,-0.9],"5037874":[91,90,90,11,8.3],"4683779":[89,88,90,11,7.9],"4683146":[83,83,81,11,8.2],"5106275":[95,95,91,10,8.9],"5105624":[89,89,85,11,8.2],"5308457":[81,80,80,11,7.8],"5101692":[70,69,71,8,2.6],"5061578":[69,69,69,11,4.0],"5210792":[71,71,70,10,3.4],"5101776":[73,71,76,11,5.8],"4683682":[81,79,85,10,8.9],"5177097":[79,82,76,11,-3.7],"5240506":[66,66,66,9,-0.2],"5457682":[63,63,60,5,-1.1],"5457681":[66,65,68,4,-1.7],"5186601":[76,75,81,11,4.6],"5106735":[82,84,78,9,5.6],"5239575":[82,80,85,11,4.7],"5221322":[87,89,79,11,5.1],"5105787":[87,87,84,11,5.1],"5174631":[67,68,67,4,0.7],"4684812":[70,70,72,11,5.1],"5210966":[72,71,72,9,5.0],"5311908":[66,63,69,9,3.2],"5254158":[76,76,73,11,4.6],"5241734":[65,65,66,5,2.0],"5455022":[65,65,62,5,-1.1],"5254172":[62,62,66,1,-1.4],"5458688":[61,62,63,2,-0.3],"5254173":[66,66,67,7,-0.5],"5175820":[60,60,61,2,-0.8],"5262456":[82,83,80,11,0.4],"5462749":[84,85,81,9,1.6],"5462746":[88,90,79,11,0.6],"5462744":[78,80,75,11,-0.9],"5314471":[84,83,88,11,-0.5],"5314474":[74,76,71,11,-1.7],"4897967":[66,67,61,6,-4.8],"5462751":[61,62,60,9,-3.3],"5462748":[71,73,68,11,-0.4],"5243217":[67,68,60,10,-5.3],"5176110":[76,77,72,11,-1.3],"5241469":[81,80,83,13,5.1],"5176065":[73,73,74,13,6.2],"5144371":[74,73,80,13,6.1],"5106463":[76,75,81,13,6.5],"5105717":[74,74,73,13,5.6],"5455073":[76,76,74,13,7.5],"5315065":[78,78,76,12,6.5],"5174941":[68,67,69,13,3.8],"5455075":[71,71,71,6,8.0],"5455077":[71,72,69,10,6.2],"5210793":[76,76,73,12,7.1],"5313165":[69,70,68,8,6.2],"5459599":[65,63,67,9,1.1],"5459416":[80,79,80,11,4.2],"5314622":[84,85,80,11,4.8],"5311857":[79,79,80,11,5.2],"5243263":[83,84,76,8,4.2],"5238220":[82,80,87,11,4.5],"5459420":[63,61,66,3,0.8],"5313931":[80,79,79,11,5.2],"5177708":[71,70,73,11,6.1],"5314613":[72,72,70,11,4.7],"5243268":[70,70,70,11,3.2],"5107562":[68,68,67,3,5.4],"5457377":[74,74,76,10,0.4],"5177717":[71,71,71,8,-0.2],"5241483":[78,76,84,10,1.2],"5176632":[85,82,92,10,0.4],"5107887":[83,85,75,10,0.5],"5457379":[70,71,69,8,-1.0],"5457374":[71,71,73,10,1.0],"4897000":[71,71,71,6,0.7],"5308415":[69,69,68,9,1.2],"4685646":[82,83,78,10,0.6],"5312300":[75,74,79,11,3.5],"5313566":[81,81,81,11,4.7],"5254161":[78,78,79,10,2.7],"5176333":[79,79,77,11,3.7],"4845358":[84,83,88,11,4.4],"5312298":[62,62,63,3,-0.7],"5311266":[65,65,66,3,-0.9],"5240520":[70,71,68,8,2.1],"5176240":[89,87,90,11,4.2],"5315576":[69,69,68,8,0.2],"5311901":[83,82,85,10,5.1],"5243278":[78,78,76,11,2.1],"5240518":[65,65,65,5,-1.1],"5210841":[65,65,65,4,-1.0],"5311863":[73,73,74,11,-1.6],"5311609":[82,81,85,11,-0.6],"5455068":[78,80,77,11,-0.5],"5239648":[77,78,74,6,3.0],"4897963":[69,68,73,10,-0.2],"5455072":[70,71,70,10,2.7],"5455071":[70,70,72,10,2.5],"5240370":[70,70,72,10,1.2],"5311607":[77,79,73,11,-1.4],"5313389":[79,80,79,13,4.1],"5313388":[76,74,85,13,4.3],"5241755":[84,86,78,13,4.4],"5241753":[78,78,78,12,4.8],"5177185":[85,86,81,13,4.2],"5459431":[70,70,71,13,2.7],"5459430":[68,67,69,13,2.7],"5313385":[80,80,80,13,4.2],"5197113":[80,79,83,13,3.3],"5176520":[74,74,78,13,1.5],"5105901":[78,78,81,13,1.4],"5313120":[74,73,81,12,2.2],"5313119":[76,77,76,12,2.2],"5457769":[69,69,70,12,2.8],"5313121":[74,74,74,13,2.8],"5457768":[73,73,75,13,1.8],"5457764":[66,66,66,5,1.8],"5311761":[71,71,75,13,1.8],"5460725":[73,72,76,8,2.7],"5460721":[67,67,67,6,0.8],"5243120":[70,71,68,5,2.4],"5142622":[87,84,89,12,8.2],"5061606":[79,79,79,12,5.7],"5239840":[73,73,73,8,8.1],"5101664":[85,85,85,11,8.5],"4711402":[84,84,82,12,8.0],"5176804":[68,67,70,5,8.2],"5351299":[77,77,78,10,5.3],"5314630":[89,89,83,12,8.4],"5311533":[61,61,61,3,-0.6],"5311532":[63,64,62,3,-0.9],"5245385":[61,61,61,3,-0.6],"5210828":[64,64,65,3,-1.3],"5164560":[78,79,77,12,6.4],"5041956":[72,73,71,12,6.5],"5176243":[80,81,76,12,6.5],"4685673":[84,83,84,12,7.5],"5174611":[81,81,80,12,8.0],"4873105":[94,94,92,12,7.0],"4869767":[78,80,74,12,7.0],"5311826":[70,70,70,10,4.1],"5144388":[70,70,69,12,5.0],"5311995":[73,72,76,12,7.5],"5311830":[67,67,65,8,0.3],"5314558":[64,64,64,7,-1.0],"5165275":[85,84,86,12,6.5],"5107144":[82,83,76,12,7.3],"5311928":[90,88,90,11,7.9],"4917097":[86,86,83,6,9.8],"5105461":[79,79,81,11,7.0],"5103589":[94,93,95,11,8.3],"5037876":[90,89,88,11,8.5],"5457351":[76,76,73,10,6.5],"5311938":[85,86,80,11,6.6],"5457347":[73,74,69,11,3.8],"5196921":[84,85,76,10,8.5],"5461657":[76,77,74,10,2.0],"5106791":[72,72,77,10,2.9],"5177520":[77,77,79,9,2.1],"5108915":[79,80,80,10,2.3],"4711691":[86,87,83,8,3.8],"5312426":[81,81,79,10,2.9],"5176143":[66,66,68,8,1.8],"5461656":[70,67,78,7,-0.7],"5313396":[62,60,66,7,0.2],"5313395":[69,69,68,10,2.2],"5311726":[69,69,71,8,3.9],"5177173":[70,69,74,13,-0.7],"5174791":[74,75,75,13,-0.3],"5459451":[79,82,75,13,-0.7],"5241743":[82,84,75,11,-0.5],"5221328":[75,74,81,13,0.2],"5325995":[63,64,62,2,-1.5],"5314681":[66,66,64,4,-1.8],"5236224":[66,66,64,4,-1.6],"5459450":[66,66,67,2,-2.5],"5464668":[61,62,62,2,-0.5],"5459448":[71,71,73,12,-0.6],"5314682":[63,63,61,4,-2.2],"5314680":[65,66,61,4,-2.3],"5314679":[63,62,67,2,-1.1],"5247624":[61,61,62,2,-1.4],"5241740":[65,66,60,9,-2.9],"5292585":[93,90,95,10,14.1],"4895753":[82,81,81,10,12.6],"5292602":[94,91,93,10,13.1],"5196916":[91,90,87,10,13.5],"5054083":[96,94,94,10,13.8],"5455875":[69,69,68,8,6.0],"5312293":[81,78,84,10,11.0],"5210821":[75,75,76,10,11.8],"5175080":[69,69,70,8,8.5],"5060718":[66,66,65,6,3.7],"5214642":[87,86,87,11,8.4],"5325990":[89,89,88,11,9.0],"5308441":[86,84,88,9,8.8],"5307569":[99,98,94,10,10.0],"5175007":[98,99,85,10,9.8],"5346752":[78,77,79,11,8.9],"5311832":[75,76,71,3,8.0],"5310771":[68,68,65,7,-1.8],"5174665":[79,77,82,9,8.2],"5173645":[71,71,68,11,3.7],"5311991":[88,88,81,11,8.4],"5311834":[67,68,67,8,-1.1],"5312998":[69,69,67,10,-0.9],"5240368":[67,67,68,4,-2.7],"5176167":[75,72,86,10,2.3],"5239825":[82,83,79,10,2.6],"5177558":[74,75,73,8,-0.0],"5105966":[85,87,80,10,3.1],"5210863":[69,69,70,10,1.8],"5455096":[74,76,72,10,3.1],"5240270":[67,67,66,9,0.5],"5239503":[67,68,61,9,-2.7],"4712848":[79,80,79,7,-0.4],"5399797":[71,71,71,6,7.5],"4937074":[86,83,90,9,10.3],"5107355":[86,84,88,9,10.5],"5107198":[90,89,91,10,9.9],"4711259":[86,86,83,10,8.9],"5241667":[87,85,88,8,10.3],"5152656":[79,78,77,10,7.3],"5243127":[81,81,78,10,8.1],"5210398":[74,73,74,10,5.2],"5461254":[68,68,68,6,1.1],"5311955":[86,85,87,11,0.3],"5240006":[80,81,82,11,0.6],"5312018":[84,84,84,11,0.3],"5239617":[76,77,77,11,0.4],"5101772":[74,73,80,9,0.7],"5311859":[72,74,67,6,2.1],"5176335":[67,68,67,11,-2.4],"5239529":[67,67,68,10,0.8],"5179291":[75,76,70,10,1.1],"5174586":[73,74,73,11,-1.0],"5314717":[83,82,83,12,0.6],"5314859":[73,72,77,12,0.7],"5242402":[77,78,76,12,0.7],"5240934":[84,87,77,12,0.1],"5174570":[83,84,80,12,0.3],"5458427":[71,71,70,9,1.9],"5458425":[68,68,67,6,-1.9],"5314718":[72,73,71,12,-0.1],"5243135":[77,78,74,12,0.9],"5240968":[67,68,62,6,-0.5],"5241920":[80,81,82,10,-5.4],"5313002":[80,83,78,10,-4.5],"5313000":[73,75,72,10,-4.5],"5254339":[78,80,78,10,-5.1],"5196942":[72,74,70,9,-4.0],"5313005":[68,68,70,10,-5.0],"5241062":[69,70,71,9,-5.0],"5105528":[69,69,70,9,-4.0],"5176386":[73,76,69,8,-6.5],"5101850":[92,92,89,9,10.6],"5234749":[89,89,87,10,9.4],"5177229":[76,77,72,10,7.0],"5175809":[87,87,83,10,9.8],"5105402":[82,79,86,10,10.0],"5458343":[62,62,64,4,-0.9],"5383758":[70,70,71,10,6.7],"5311921":[71,71,71,9,7.5],"5101841":[68,68,68,7,5.0],"5458344":[69,69,70,9,4.3],"5144570":[67,68,65,6,-0.7],"5142358":[80,80,75,10,8.5],"5107346":[76,76,75,10,9.7],"5236223":[90,88,98,11,7.8],"5105970":[74,75,71,10,6.4],"5316046":[84,83,85,11,7.3],"5241311":[84,83,83,11,6.9],"4711270":[80,81,75,11,7.2],"5308450":[78,77,80,11,7.7],"4848628":[79,80,76,11,6.6],"5313939":[74,74,75,10,7.9],"5210790":[74,74,73,11,8.0],"5313493":[85,88,79,12,-0.2],"5242643":[77,75,84,12,2.1],"5313281":[73,75,73,7,-7.5],"5177260":[78,80,76,12,1.1],"5041938":[78,78,78,12,0.6],"5313279":[73,72,75,12,2.7],"5241676":[75,75,75,12,1.1],"5459306":[71,69,76,11,2.0],"5313284":[69,70,68,8,0.6],"5314287":[81,81,79,10,11.0],"5176752":[92,90,90,12,10.7],"5459307":[80,79,79,12,9.6],"5313708":[73,72,74,12,10.1],"5241679":[85,84,83,12,9.9],"5459311":[68,67,70,11,8.6],"5176417":[76,76,75,10,10.0],"5313710":[74,73,75,12,9.9],"5241684":[76,75,76,12,8.3],"5176384":[75,75,73,12,9.2],"5462472":[82,83,76,11,5.3],"5314439":[77,76,82,14,4.7],"5260344":[74,75,73,13,4.4],"5462466":[64,60,68,12,1.1],"5314443":[81,80,84,14,4.5],"5462473":[64,64,65,3,-1.4],"5462471":[64,64,66,5,2.0],"5174298":[73,73,73,14,3.0],"5462470":[81,82,78,13,5.7],"5462469":[73,73,73,13,3.1],"5462468":[71,71,72,13,5.4],"5462467":[67,67,66,7,0.9],"5462465":[75,73,80,12,5.0],"5458772":[76,76,77,11,1.3],"5314210":[75,75,77,11,2.6],"5240511":[83,85,77,11,1.8],"5177041":[79,79,79,10,2.5],"5174970":[82,78,90,11,2.8],"5458773":[67,67,69,8,3.0],"5458771":[74,73,75,10,2.6],"4701266":[66,66,66,6,2.2],"5241383":[76,76,78,9,3.0],"5221325":[64,63,66,6,0.5],"4884257":[78,79,76,11,3.4],"4691165":[72,72,70,10,2.2],"5101840":[90,89,89,12,7.5],"5177691":[83,83,81,12,6.3],"5106280":[82,81,82,10,8.4],"5105642":[87,88,79,12,7.9],"5280896":[79,79,77,12,7.2],"5240884":[80,79,80,12,6.4],"5149083":[74,73,74,11,7.6],"5101828":[65,64,66,4,-1.7],"5311934":[73,74,71,8,3.3],"5238183":[64,64,65,3,-0.3],"5210787":[77,79,71,11,4.6],"5086370":[66,67,62,4,-1.3],"5459540":[80,77,90,12,1.2],"5323981":[87,87,85,12,1.4],"5459541":[76,75,80,12,1.3],"5459537":[85,88,75,12,1.7],"5323980":[78,79,76,12,1.2],"5323978":[70,68,74,12,2.0],"5176066":[69,69,72,10,1.3],"5459542":[67,68,61,9,-3.0],"5459538":[72,72,72,12,-0.1],"5312051":[66,65,69,7,1.9],"5243043":[72,72,74,13,0.6],"5176034":[76,74,85,13,1.0],"5461241":[73,74,73,12,-5.0],"5314457":[80,82,74,13,0.4],"5176030":[81,82,80,13,0.3],"5461244":[66,67,66,4,-2.0],"5461242":[63,64,61,4,-3.4],"5314458":[74,75,72,13,-1.1],"5243051":[69,69,68,10,-1.3],"5243050":[66,66,65,7,-0.7],"5461245":[66,66,65,5,-2.8],"5461243":[69,72,60,12,-5.4],"5314459":[67,68,67,9,-1.8],"5243046":[66,66,61,4,-3.3],"5108808":[70,71,69,13,-0.5],"5455070":[76,77,77,10,-0.2],"5198203":[67,67,67,4,-1.9],"5239816":[81,81,83,11,0.4],"5196954":[82,82,81,9,0.5],"5311946":[74,76,72,11,-0.8],"5241390":[77,77,82,11,0.2],"5174594":[84,85,83,11,0.1],"5107269":[81,82,79,11,0.2],"5308445":[75,75,77,11,-0.3],"5239587":[69,69,69,11,-0.9],"5106056":[74,73,79,11,0.2],"4848631":[72,73,71,11,1.0],"5113182":[78,80,76,12,-1.6],"5106611":[81,82,83,12,-3.2],"5459887":[78,78,78,13,-2.5],"5325085":[75,76,74,13,-3.0],"5176711":[73,74,75,13,-2.4],"5459892":[66,66,64,5,-1.7],"5459890":[72,72,76,13,-3.0],"5459889":[61,61,65,3,-2.5],"5314614":[77,78,77,12,-2.2],"5311932":[60,60,60,10,-6.5],"5313529":[69,70,70,13,-3.2],"5459891":[61,62,61,3,-1.5],"5176345":[63,64,60,4,-3.9],"5311860":[77,80,71,12,0.7],"5061602":[80,80,81,8,1.0],"5313634":[85,86,82,12,0.4],"5175669":[84,84,84,12,0.5],"5106039":[79,80,81,12,0.4],"5313509":[72,72,70,12,0.0],"5456904":[67,67,69,11,-2.6],"5456902":[67,67,67,12,0.3],"5314168":[76,78,74,12,-0.2],"5313508":[72,71,75,12,0.2],"5311524":[63,61,67,10,-1.3],"5458290":[67,69,61,7,-2.2],"5462522":[81,80,82,9,9.6],"5462515":[88,84,95,9,9.7],"5462516":[87,82,95,9,9.9],"5462514":[76,77,73,5,8.4],"5462513":[83,82,81,8,9.7],"5462517":[72,72,72,9,9.0],"5462512":[81,80,83,9,9.6],"5312305":[75,74,77,9,9.4],"5328456":[85,84,87,12,7.3],"5101689":[85,82,88,10,6.5],"5176425":[90,90,89,11,7.4],"5107312":[95,96,89,12,7.1],"4592579":[81,83,74,12,6.5],"5458619":[70,69,72,10,3.1],"5144117":[70,70,70,9,4.9],"5312047":[62,63,61,3,-0.5],"5264730":[66,65,65,8,2.1],"5106706":[77,76,81,11,6.9],"4869737":[69,70,70,4,-4.8],"4845382":[75,76,74,12,4.3],"5175352":[79,78,84,11,2.2],"5176379":[78,77,81,11,3.0],"5460082":[82,83,80,11,3.4],"5176188":[82,79,87,9,4.8],"5149117":[82,83,82,10,3.7],"4848642":[79,80,76,11,3.2],"5313681":[72,72,70,9,1.6],"5239798":[70,71,71,6,-1.9],"5231350":[76,76,77,11,3.9],"5281366":[80,81,75,9,7.4],"5175357":[90,90,85,11,6.9],"5093403":[78,77,78,10,5.1],"5103590":[88,89,82,11,6.3],"4712846":[79,80,78,11,6.4],"5457340":[63,63,66,3,1.2],"5457339":[66,65,66,4,2.4],"5239600":[78,78,79,9,5.6],"5152658":[77,75,81,11,5.9],"5061598":[70,69,72,11,5.4],"5457338":[79,77,87,11,6.4],"5311923":[66,66,66,7,1.1],"5101794":[74,74,72,11,4.8],"5460064":[70,70,70,10,-3.5],"5311837":[83,84,82,10,-2.9],"5460063":[72,73,73,10,-2.9],"5313695":[76,77,75,10,-2.9],"5313693":[84,89,75,7,-6.4],"5313697":[68,67,70,10,-2.1],"5189273":[68,67,74,10,-3.3],"5460067":[67,66,70,9,-3.2],"5460061":[74,73,77,7,-0.7],"5241624":[83,84,79,10,2.7],"5314798":[83,83,83,10,3.5],"5308430":[89,89,89,10,3.7],"5107320":[73,72,76,10,2.5],"5101865":[77,76,84,6,2.5],"5461729":[68,68,66,7,0.6],"5461728":[76,76,75,10,3.5],"5314800":[71,73,68,9,0.2],"5314799":[73,73,71,10,3.7],"5176227":[71,70,74,10,2.1],"5175920":[73,71,78,11,-0.4],"5255091":[87,88,80,11,-0.7],"5313700":[79,81,77,11,-0.5],"5242642":[73,73,74,11,-0.7],"5241722":[78,79,78,11,-1.3],"5460681":[73,75,70,11,-1.7],"5460684":[72,73,71,11,-1.7],"5175921":[77,75,86,11,-1.3],"5175919":[66,66,68,11,-1.3],"5175705":[60,60,67,10,2.2],"5457767":[70,70,70,7,4.2],"5242134":[77,77,79,11,3.2],"5330038":[63,63,61,5,0.0],"5176561":[68,68,68,7,1.0],"5105882":[69,69,70,10,-2.4],"5105847":[87,85,90,10,-1.2],"5101675":[74,75,71,10,-1.4],"5176351":[79,81,75,10,-1.7],"4896368":[78,82,73,9,-0.6],"5313378":[77,78,77,10,-1.5],"5176139":[69,69,70,10,-2.1],"5176138":[73,74,76,10,-1.4],"5314279":[66,67,60,9,-5.0],"5119069":[77,79,74,10,-1.7],"5176571":[77,75,82,9,2.7],"4873220":[71,69,78,10,3.2],"5241686":[76,75,84,10,2.8],"5176166":[75,77,73,6,-0.2],"4711257":[84,85,80,9,2.0],"5460932":[75,76,74,10,2.9],"5460931":[69,69,72,6,-1.9],"5313130":[71,70,73,10,1.8],"5106292":[63,62,67,2,-0.7],"5176213":[70,72,69,3,-3.3],"5185443":[82,82,78,11,7.2],"5176136":[84,83,86,11,7.7],"5210941":[88,89,79,11,7.8],"5142729":[95,92,97,10,8.9],"5060732":[94,93,93,11,8.3],"5222135":[74,74,71,11,5.1],"5142711":[77,76,79,11,7.6],"5041952":[70,69,74,11,6.9],"5165276":[77,76,76,11,6.3],"5455090":[89,90,85,12,3.3],"5455089":[95,95,91,12,3.2],"5455086":[88,89,86,12,3.5],"5107811":[79,78,81,12,3.5],"4685660":[79,80,76,12,3.4],"5455088":[69,68,71,11,5.7],"5455087":[69,69,66,7,3.1],"5455085":[79,79,76,12,4.5],"5314194":[67,67,67,5,4.0],"5176530":[73,72,77,12,2.8],"4712866":[67,67,66,6,1.9],"5107377":[67,67,67,4,2.0],"5176481":[68,68,67,4,6.3],"4858602":[64,64,66,5,-2.9],"5459418":[67,67,64,6,0.7],"5459417":[69,69,70,7,5.5],"5455692":[61,61,62,3,-0.3],"5101784":[71,71,74,7,0.4],"5455844":[81,82,78,11,3.1],"5178038":[80,80,80,11,3.3],"5241300":[74,75,73,11,3.0],"5328605":[75,76,71,10,2.2],"5107857":[80,80,83,11,2.6],"5101826":[74,72,80,11,3.1],"5455841":[76,76,74,11,4.1],"5313252":[64,65,65,5,-4.6],"5241299":[70,71,69,6,-3.8],"5176494":[75,75,76,11,4.0],"4873130":[68,68,69,5,7.6],"5457766":[64,65,64,2,-1.2],"5457765":[62,62,64,2,-1.5],"5459999":[71,72,69,12,2.4],"5314753":[80,79,82,12,4.6],"5312327":[81,81,79,12,4.2],"5106590":[75,75,76,12,1.4],"5106245":[82,82,78,12,4.2],"5459998":[89,91,79,12,4.4],"5239595":[79,77,86,12,5.5],"5460001":[84,85,79,12,5.2],"5460000":[74,74,74,12,3.0],"5242264":[75,75,77,12,3.6],"5240530":[69,68,70,10,2.6],"5239996":[83,84,79,11,1.5],"5254160":[78,78,77,11,1.6],"5144553":[81,82,79,11,2.0],"4895747":[81,83,80,9,1.4],"4683761":[90,92,84,10,2.5],"5458629":[66,66,66,4,1.6],"5458628":[70,70,68,9,2.1],"5314165":[76,76,77,11,1.1],"5312287":[77,77,77,10,1.5],"5313440":[68,69,67,11,-0.3],"5461621":[71,70,74,8,8.1],"5461619":[79,79,79,12,3.9],"5240665":[73,73,72,8,3.4],"5177538":[82,83,76,12,4.1],"5176218":[88,85,93,12,3.4],"5314309":[75,76,74,12,3.2],"5243238":[71,71,71,11,3.6],"5106839":[71,71,69,11,2.5],"5461616":[70,71,65,8,-0.3],"5322159":[68,67,70,11,4.6],"5313271":[74,72,79,11,5.5],"5314748":[80,77,88,11,5.0],"5121428":[78,77,80,4,9.0],"5312174":[78,79,74,11,3.6],"5247673":[85,86,83,11,1.6],"5176556":[79,79,82,9,3.3],"5314204":[75,75,75,11,0.9],"5462535":[73,71,78,11,3.2],"5462534":[77,77,79,11,2.9],"5314747":[70,70,69,10,2.4],"5458631":[73,73,72,4,3.4],"5313270":[86,86,82,11,9.6],"5177139":[85,85,83,11,9.5],"5314339":[89,89,86,9,10.2],"4895746":[96,96,89,11,9.5],"5240885":[74,74,76,8,9.6],"5177047":[76,75,78,10,6.8],"5174958":[68,68,68,7,5.3],"5105533":[80,79,80,11,9.7],"5458630":[69,69,68,9,8.0],"5242617":[79,77,81,10,7.7],"5060728":[74,74,74,11,9.9],"5144551":[92,89,99,11,8.7],"5311831":[75,76,71,10,7.1],"5314298":[93,94,87,11,9.1],"5242598":[84,85,79,11,8.4],"5103571":[81,80,83,11,8.9],"5312061":[77,74,82,11,10.3],"5174580":[66,67,60,7,-1.2],"5144552":[80,80,79,11,6.1],"5458758":[66,66,66,9,2.1],"5237435":[79,80,76,11,8.5],"5314853":[78,78,78,13,5.6],"5242994":[81,80,84,11,5.6],"5242946":[88,87,90,13,6.3],"5456913":[77,78,74,13,3.7],"5456910":[80,79,79,13,6.9],"5456911":[71,72,69,13,3.6],"5456908":[69,70,63,7,-0.7],"5314851":[72,71,73,13,4.9],"5456912":[68,68,68,11,2.9],"5456909":[77,77,80,13,5.8],"5314852":[64,65,60,5,-3.1],"5314850":[65,66,60,8,-2.0],"5314568":[69,69,69,11,2.4],"5257960":[69,70,68,12,3.4],"5177226":[76,77,73,13,4.7],"5313671":[84,83,86,11,5.0],"5174601":[75,74,76,6,6.7],"5313179":[86,86,84,11,6.2],"5176788":[83,84,82,11,6.0],"4684620":[78,80,73,11,4.7],"5461601":[71,71,71,11,3.8],"5106717":[83,83,84,11,6.4],"5308005":[66,66,63,9,1.5],"5240615":[70,71,68,11,3.4],"5177709":[74,74,75,11,5.8],"5314475":[64,65,63,2,1.3],"5241869":[81,79,84,9,8.6],"5240355":[72,70,75,11,8.8],"5314805":[83,84,80,11,8.9],"5108054":[74,73,77,11,7.2],"5107807":[86,83,90,11,8.8],"5465878":[73,72,73,9,10.1],"5465881":[70,70,68,10,3.5],"5243188":[77,76,78,11,6.8],"5241303":[67,67,69,6,3.4],"5105563":[79,78,82,9,8.5],"5313149":[83,84,78,10,1.5],"5461588":[81,79,87,12,2.2],"5461585":[79,80,78,12,2.4],"5461583":[77,78,74,11,3.8],"5461581":[74,74,79,12,1.8],"5254333":[84,84,83,12,2.5],"5247700":[76,76,76,10,4.6],"5461584":[75,75,77,12,3.5],"5461618":[76,76,77,9,7.9],"5461620":[69,69,68,5,4.6],"5461617":[67,67,66,7,4.4],"4577803":[77,78,72,11,5.1],"4685685":[84,81,89,10,5.5],"5311835":[79,80,77,11,5.6],"5107148":[80,78,86,11,5.6],"5106288":[86,85,87,11,6.0],"5037870":[84,84,78,11,6.9],"5459480":[75,76,73,7,2.3],"5459479":[64,64,66,3,-1.3],"5102799":[72,72,70,11,4.3],"5241721":[69,70,66,10,0.9],"5238170":[83,82,83,11,5.6],"5261278":[85,84,83,13,0.3],"5462509":[72,72,72,13,-3.8],"5314612":[79,81,76,11,0.7],"5243276":[75,75,76,10,2.7],"5176197":[80,81,77,12,0.3],"5314611":[70,71,70,3,-2.2],"5462508":[74,75,74,13,-0.3],"5462507":[75,76,75,13,-1.1],"5243204":[74,74,75,13,0.1],"5242590":[76,75,78,12,5.9],"5176140":[85,84,86,11,5.6],"5248004":[82,84,75,11,3.5],"5243236":[80,78,85,12,6.0],"5176784":[84,84,81,12,6.0],"5174576":[69,68,69,11,4.3],"5107211":[71,72,69,11,1.3],"5461502":[76,75,78,12,6.3],"5461497":[83,83,81,12,4.8],"5105798":[87,85,84,10,8.8],"5144554":[77,75,79,10,9.6],"5082704":[85,83,84,11,11.6],"4711306":[86,84,86,11,10.9],"5101833":[94,94,89,11,12.0],"4684276":[92,94,80,9,12.7],"5241440":[77,75,83,8,5.5],"5220874":[76,76,77,6,6.6],"5222716":[74,74,75,10,8.8],"5210406":[86,85,82,11,11.2],"5144523":[79,78,80,11,10.6],"5281137":[81,78,88,11,6.0],"4895780":[91,90,90,11,8.4],"5464194":[86,85,83,11,9.1],"5107782":[95,94,94,11,8.6],"5105794":[85,84,84,11,8.3],"5458830":[93,92,89,11,8.4],"5174959":[80,82,75,11,6.6],"5060733":[79,79,79,11,8.4],"5106599":[72,71,74,4,5.8],"5180962":[79,80,78,11,5.0],"5311610":[76,74,84,11,4.3],"5456898":[74,72,80,11,5.4],"5316030":[77,77,75,11,4.7],"5240417":[72,71,75,5,9.8],"4870563":[77,77,76,11,6.0],"5456901":[68,69,67,10,1.5],"5323227":[70,69,71,7,8.4],"5456899":[69,69,69,7,1.0],"5456897":[65,64,65,6,3.5],"5456896":[73,73,73,11,2.1],"5313453":[77,78,72,11,5.9],"5177284":[72,72,73,11,5.0],"5455519":[89,87,94,10,5.7],"5312048":[90,90,87,10,5.9],"5174582":[80,80,81,10,3.7],"5175671":[82,83,77,10,5.4],"5142726":[86,87,79,9,6.7],"5455518":[67,67,67,5,-2.5],"5173589":[64,65,64,3,-1.8],"5105855":[78,77,80,9,6.8],"5105778":[69,70,69,9,4.2],"5101805":[69,69,71,10,-0.4],"4895776":[84,83,84,11,7.5],"4683769":[84,80,90,10,8.0],"5362459":[90,88,94,10,8.3],"5182412":[91,89,91,11,8.6],"5060703":[82,81,83,11,7.9],"5281374":[68,68,68,5,-2.0],"5455871":[72,71,72,9,6.3],"5175900":[80,79,82,11,7.7],"5175657":[70,70,68,9,6.4],"5317410":[66,66,64,4,-2.6],"5107172":[73,72,75,11,2.9],"5311850":[76,79,72,7,-3.2],"5241919":[75,75,80,11,2.3],"5175008":[82,81,86,11,1.5],"5144475":[83,85,76,11,1.9],"5462493":[62,62,64,2,-0.4],"5242414":[77,75,83,11,3.2],"5462492":[72,73,70,11,3.3],"5462491":[66,66,66,4,-2.3],"5462490":[74,75,73,10,4.2],"5243253":[66,66,64,7,1.0],"5174452":[79,79,80,10,0.6],"5313879":[84,83,87,11,-0.7],"5177126":[72,73,72,11,-0.8],"5175146":[80,78,89,11,-1.7],"4845387":[78,78,82,11,-0.8],"5461337":[68,69,68,9,-0.6],"5313878":[67,67,67,8,-0.8],"5176401":[75,75,76,11,-0.8],"5461333":[69,69,71,8,0.2],"5105633":[82,84,76,11,-0.6],"5321954":[93,93,93,12,2.3],"5105631":[74,76,72,13,0.9],"5455853":[81,82,80,13,1.7],"5455852":[86,87,82,12,2.2],"5108046":[72,72,72,13,0.7],"5455859":[73,74,71,10,0.3],"5182081":[75,77,70,13,2.1],"5455858":[67,67,68,7,1.6],"5455855":[71,71,73,11,0.8],"5455854":[73,74,71,12,-0.3],"5313032":[66,67,62,5,0.2],"5458431":[65,65,62,5,-0.3],"5458432":[65,65,65,3,-0.9],"5107285":[75,74,80,7,2.2],"5108101":[69,69,70,10,0.4],"5458646":[72,72,72,10,-0.3],"5313086":[73,75,71,10,-0.1],"5240973":[85,85,83,9,1.5],"5240619":[85,83,89,10,1.5],"5164369":[73,73,73,9,0.1],"5458645":[70,72,67,7,-1.1],"5314464":[71,72,70,10,1.1],"5106291":[82,83,80,10,1.2],"5101624":[83,83,82,10,0.6],"5176731":[82,81,83,11,2.8],"4683781":[77,78,76,11,2.4],"5174612":[77,79,73,11,3.4],"5107298":[88,86,90,11,1.4],"4845378":[81,82,79,10,3.0],"5240748":[69,68,70,8,3.5],"5240263":[74,73,79,11,2.1],"5196866":[71,70,71,11,3.0],"5461628":[70,70,69,11,3.4],"5461627":[75,75,77,11,2.8],"5462495":[73,75,72,13,-2.5],"5314582":[74,74,78,13,-2.9],"5107076":[87,88,83,12,-2.0],"5241292":[74,74,78,13,-2.8],"5107351":[84,84,85,12,-1.9],"5462497":[68,69,65,11,-4.1],"5462496":[67,67,67,13,-1.9],"5243262":[69,69,71,12,-2.0],"5462498":[74,76,72,13,-2.7],"5176334":[75,74,79,7,1.5],"5176222":[65,65,64,6,-2.1],"5455836":[84,83,85,11,5.0],"5455833":[84,78,95,11,6.8],"5455835":[78,78,78,11,5.8],"5455832":[85,88,74,11,6.9],"5314769":[69,68,71,10,6.5],"5455838":[76,77,72,10,7.1],"5455837":[68,68,68,9,4.5],"5255600":[72,72,74,10,3.5],"5107151":[67,67,67,5,9.4],"5455839":[76,76,78,11,4.9],"5455834":[72,74,68,11,2.6],"5314739":[68,67,70,3,10.9],"5313167":[70,69,70,10,6.2],"5262112":[70,71,67,9,2.1],"5241663":[85,84,87,11,3.9],"5191367":[88,87,87,7,5.5],"5313258":[75,76,75,11,4.1],"5313257":[71,70,73,11,2.9],"5239560":[89,90,85,11,3.8],"5455106":[71,72,70,11,2.0],"5455104":[75,74,76,10,3.5],"5313259":[68,68,69,10,1.4],"5455105":[62,62,64,3,2.7],"5455103":[71,72,68,11,3.4],"5455102":[65,65,63,4,0.3],"5313255":[71,70,71,11,3.2],"5177741":[78,79,78,11,3.9],"5174559":[75,74,77,11,5.1],"5142356":[95,93,97,11,6.4],"5174557":[89,89,85,11,6.3],"5106775":[80,81,77,11,5.6],"5101669":[83,82,85,11,6.1],"5322518":[66,67,65,3,1.5],"5313085":[62,62,63,1,-0.2],"5262996":[66,66,66,3,1.0],"5144530":[86,84,89,11,6.2],"4917161":[68,68,69,10,3.5],"5196882":[66,65,67,4,2.9],"5144501":[65,66,63,3,1.1],"5101656":[76,77,74,11,6.0],"5242587":[77,77,78,10,-0.2],"5312322":[82,83,78,10,-0.4],"5242550":[72,73,74,9,-1.1],"5175067":[81,80,85,10,-0.3],"4873192":[75,78,72,10,-1.0],"5459984":[78,77,84,10,-0.6],"5312037":[67,67,69,5,-0.0],"5312321":[77,76,83,10,-0.3],"5242583":[71,70,74,10,-1.0],"5314648":[86,84,90,12,4.6],"5182415":[78,78,80,12,2.4],"4684843":[89,87,93,12,4.0],"5459462":[74,76,70,12,2.4],"5108877":[88,90,80,12,2.8],"5314646":[76,75,78,10,2.9],"5459460":[71,71,72,11,3.1],"5459459":[69,69,69,4,8.9],"5317846":[66,66,60,5,-2.6],"5314644":[72,72,71,12,2.4],"5455840":[65,65,65,8,3.5],"5241346":[70,70,73,10,-3.3],"5458455":[69,70,67,9,-2.2],"5106804":[79,81,74,11,4.7],"5460978":[72,70,77,11,4.6],"5460976":[70,69,72,5,5.7],"5314351":[77,76,78,11,4.9],"5177167":[83,84,79,11,5.0],"5460979":[75,76,72,7,4.8],"5314362":[82,79,87,11,5.5],"5240279":[75,73,81,11,4.6],"5314349":[69,69,70,8,0.9],"5313455":[73,72,74,11,5.3],"5239753":[88,89,81,10,5.2],"5174633":[89,89,86,9,6.7],"5106864":[84,83,86,11,9.5],"5258494":[89,87,90,11,9.8],"5210795":[94,93,92,11,10.3],"5177114":[80,79,79,11,10.0],"4848619":[85,85,79,10,9.9],"5241230":[80,81,75,11,9.6],"5346556":[81,80,79,11,8.5],"5239821":[84,82,83,11,9.9],"5142625":[80,79,79,11,8.9],"5455847":[66,66,65,7,-0.2],"5313239":[90,91,84,11,6.8],"5108047":[76,75,78,7,9.2],"5107851":[86,87,82,11,6.7],"5105419":[77,79,72,11,4.3],"5455845":[80,82,75,11,4.0],"5308449":[88,87,88,11,6.4],"5178202":[67,67,67,9,-1.3],"5312011":[80,79,83,9,6.5],"5312007":[85,86,82,9,5.6],"5242269":[79,79,79,7,8.3],"5242267":[72,70,75,9,7.0],"5239525":[92,94,86,9,7.6],"5312012":[79,80,76,8,7.2],"5312010":[74,73,77,9,6.2],"5312009":[72,71,73,9,5.5],"5460045":[80,80,81,12,-0.6],"5176404":[81,82,81,12,-1.3],"5241718":[79,82,75,10,-0.7],"5241717":[79,82,73,12,-1.4],"5175898":[74,75,74,12,-3.0],"5460043":[63,63,65,3,-1.5],"5460040":[78,80,72,12,-1.2],"5313692":[67,68,66,10,-1.0],"5313690":[70,72,66,8,-0.9],"5241719":[62,62,62,4,-2.0],"5241716":[72,72,75,12,-3.0],"5175897":[70,71,67,12,-1.2],"5460046":[68,69,68,10,-4.0],"5460044":[72,73,68,10,-0.4],"5460042":[67,67,64,12,-3.1],"5460041":[66,66,68,5,-3.3],"5313691":[73,73,74,12,-2.3],"5313689":[66,66,61,7,-3.0],"5457875":[71,71,72,13,2.9],"4895789":[77,79,73,14,0.7],"5457874":[76,77,74,11,2.8],"5457872":[85,88,76,14,0.5],"5176682":[78,79,79,13,-2.5],"5457871":[67,67,68,4,3.7],"5457870":[65,65,65,3,3.2],"5313191":[79,78,81,14,1.8],"5239827":[65,64,67,3,3.0],"5239768":[72,72,73,14,1.1],"5239627":[68,67,69,11,2.7],"5239632":[74,73,75,12,5.9],"4898165":[84,83,84,12,4.7],"5458779":[78,78,78,12,6.6],"5105780":[85,87,79,12,6.4],"4897974":[79,79,80,12,5.9],"5242907":[78,77,83,10,7.0],"5458782":[71,71,68,9,5.3],"5177285":[73,73,74,7,6.6],"5176275":[76,76,75,12,6.1],"5457738":[69,70,67,7,2.5],"5459470":[78,76,79,12,6.9],"5060696":[87,88,83,10,6.5],"5175952":[88,88,85,12,8.2],"5156117":[88,87,87,10,10.5],"5107804":[83,77,96,12,7.9],"5210913":[68,68,69,8,2.7],"5176263":[83,84,79,12,8.0],"4870565":[78,79,73,10,7.9],"5177187":[71,71,72,10,5.6],"5177188":[65,60,68,11,3.7],"5101765":[76,76,77,12,6.7],"5314534":[80,80,77,10,8.9],"5313861":[88,84,91,11,9.8],"5460695":[84,86,77,10,10.8],"5241724":[85,85,80,11,9.7],"4873102":[78,76,84,11,8.6],"5460697":[65,65,65,3,2.0],"5248173":[89,90,82,10,9.2],"5242610":[71,70,72,10,7.6],"5239655":[84,81,87,11,9.1],"5460696":[68,68,68,9,6.4],"5314533":[62,63,62,2,-1.1],"5309820":[68,68,68,8,5.2],"5308433":[71,71,69,7,5.1],"5312925":[77,75,80,10,9.4],"5312926":[80,79,81,10,11.0],"5312922":[83,82,81,11,10.5],"5239782":[80,77,85,11,10.9],"5239780":[89,89,88,10,11.2],"5461543":[73,72,72,11,7.5],"5313756":[78,79,74,10,10.5],"5175860":[74,73,76,11,9.5],"5461541":[69,69,69,8,2.5],"5461540":[77,76,76,11,9.5],"5461539":[78,77,80,11,8.0],"5312921":[66,66,64,7,-1.3],"5312920":[68,69,61,8,-0.3],"5111680":[75,75,73,9,7.9],"5455705":[63,64,62,4,-0.3],"5144493":[64,64,61,5,-0.7],"5144098":[67,67,68,5,-1.5],"5070506":[69,69,70,9,6.1],"5314627":[89,89,90,11,-0.7],"5313546":[80,81,78,10,-1.4],"5241700":[88,88,89,11,-0.7],"5241635":[78,79,77,11,-0.7],"5234298":[80,82,79,11,-0.8],"5459398":[81,80,86,8,-2.2],"5177264":[67,68,67,11,-1.6],"5459396":[70,71,70,10,-2.1],"5314629":[73,74,72,11,-1.0],"5176814":[82,81,84,12,4.2],"5108011":[77,77,75,12,4.6],"5313199":[74,75,71,12,3.3],"5459175":[87,85,90,12,4.0],"5108764":[86,87,83,11,3.7],"5464868":[67,67,65,8,1.5],"5314499":[79,80,76,11,3.4],"5459177":[77,76,80,10,3.8],"5459176":[67,68,65,6,-2.2],"5459174":[69,68,70,8,1.0],"5242947":[79,78,82,11,1.4],"5313377":[79,80,79,11,1.0],"5241699":[73,72,75,11,0.6],"5144092":[79,79,77,11,2.2],"4683765":[77,79,71,11,1.6],"5459137":[74,75,72,11,-0.9],"5459133":[69,70,70,11,-1.2],"5459132":[70,71,70,11,-1.3],"5323987":[72,74,71,10,-0.7],"5319763":[69,70,69,9,0.1],"5054088":[70,69,74,4,-6.3],"5458729":[79,79,79,11,2.5],"5112189":[83,83,83,11,3.8],"5458720":[87,89,80,11,4.0],"5191663":[81,78,88,11,4.2],"5107275":[88,89,83,11,3.8],"5458728":[70,70,71,10,3.5],"5458723":[70,69,71,9,5.0],"5281348":[74,75,73,9,2.6],"5106034":[79,77,86,13,7.1],"4684986":[71,70,76,11,8.2],"5313944":[77,76,81,13,6.0],"5242631":[82,83,76,13,7.9],"5176269":[78,77,80,13,6.4],"5313949":[74,73,76,8,8.0],"5459597":[74,74,72,9,4.2],"5313950":[70,70,71,13,4.9],"5313948":[72,70,75,13,6.5],"5313946":[75,75,75,13,6.8],"5174634":[80,79,83,12,3.6],"4432204":[78,78,80,12,1.6],"5240616":[73,73,74,12,4.7],"5176674":[81,81,79,12,5.2],"4708220":[75,75,76,12,4.2],"5458216":[64,64,66,2,-1.5],"5458214":[67,67,68,5,9.3],"5311864":[62,62,61,3,-1.0],"5239645":[65,65,66,6,-1.7],"5175408":[75,74,77,12,5.3],"5175375":[71,70,73,12,5.2],"5458215":[65,65,66,4,0.5],"5458213":[74,74,73,12,4.1],"5322179":[67,67,61,4,-2.5],"5311866":[62,62,66,2,-1.7],"5254317":[76,77,73,12,5.1],"5174292":[75,76,73,12,-0.7],"4432739":[72,72,71,7,9.6],"5455848":[69,69,67,7,7.3],"5316128":[68,68,67,10,1.8],"5461294":[74,71,80,9,6.4],"5174608":[86,86,82,9,6.1],"5313048":[89,89,87,9,6.2],"5254340":[84,83,87,9,7.1],"5254338":[95,97,84,9,7.5],"5461297":[78,76,82,9,7.4],"5461296":[70,70,71,6,-0.4],"5312303":[61,61,61,3,-0.6],"5461293":[78,77,81,9,3.6],"4684163":[77,77,78,9,5.5],"5313155":[81,80,82,11,7.2],"5101686":[86,84,88,11,7.8],"5324033":[76,77,73,10,5.3],"5243019":[77,77,77,10,7.7],"5176043":[78,79,77,11,8.2],"5460763":[77,76,78,11,7.2],"5460767":[75,73,79,11,6.8],"5460764":[66,66,67,7,6.2],"5316045":[74,73,72,8,7.9],"4711838":[80,80,79,10,7.3],"5239775":[76,77,77,4,-6.4],"5461283":[61,61,63,3,-0.3],"5458305":[92,92,89,11,1.1],"5458304":[86,85,88,11,0.4],"5311884":[79,79,80,11,0.9],"5240933":[82,84,76,11,1.0],"5239758":[83,83,83,11,0.5],"5311885":[65,65,65,3,-1.1],"5241617":[74,73,75,10,1.2],"5458303":[63,63,64,3,-0.9],"5458302":[62,62,62,2,-0.5],"5458301":[68,68,68,9,-1.8],"5311886":[66,66,65,3,-1.5],"5210830":[68,69,67,11,-0.6],"5174668":[62,62,61,3,-0.6],"5174666":[71,72,71,8,5.2],"5242564":[79,79,79,9,3.7],"5313562":[87,85,89,9,4.0],"5312969":[77,77,78,9,2.2],"5312968":[81,84,75,9,2.9],"5106768":[80,81,77,9,4.1],"5312971":[68,68,68,8,4.1],"5455097":[74,74,75,9,7.1],"5247446":[69,69,69,8,1.2],"5243405":[70,71,69,6,5.7],"5242400":[75,75,76,9,4.6],"5176217":[65,64,67,4,2.7],"5454839":[61,61,62,2,-0.6],"5461199":[68,68,68,7,2.1],"5458171":[68,69,67,10,-3.3],"5458170":[63,64,61,5,-1.1],"5314454":[63,63,64,3,1.4],"5248299":[80,78,85,12,8.8],"5461638":[79,79,76,12,7.8],"5461632":[86,84,88,13,10.5],"5177218":[89,88,88,13,10.0],"4432524":[80,81,78,8,6.0],"5461639":[69,68,70,9,9.0],"5461636":[69,69,69,5,7.7],"5461635":[75,75,71,10,10.4],"5461637":[69,69,68,6,7.1],"5314355":[79,77,83,10,11.7],"5461634":[67,67,65,6,3.3],"5461633":[76,75,78,11,9.2],"5105760":[84,82,85,11,9.6],"5105547":[78,75,84,12,11.0],"4848640":[80,78,84,6,0.7],"5176159":[65,65,65,5,-3.8],"5175726":[73,73,72,10,1.8],"5241002":[78,77,85,12,-1.1],"5105634":[75,75,78,12,0.5],"5101832":[83,85,79,12,-0.1],"5313563":[79,81,76,12,-0.7],"5107878":[79,80,81,12,0.0],"5458414":[66,66,64,6,-2.2],"5095062":[72,72,72,12,-1.2],"5458411":[70,71,69,9,-2.2],"5164370":[80,78,84,10,6.5],"5107174":[91,90,91,11,4.4],"5241338":[86,83,90,11,4.5],"5292604":[77,76,83,11,3.7],"5210397":[84,85,79,11,4.5],"5312292":[66,66,67,2,2.5],"5175009":[75,75,75,11,2.6],"5210812":[73,74,71,9,5.2],"5210805":[66,64,69,10,1.2],"5142618":[80,79,82,11,3.1],"5105531":[76,77,76,6,-1.2],"5243102":[82,80,89,12,0.3],"5101806":[85,85,86,12,0.6],"4917385":[81,83,77,10,-1.4],"4873087":[81,82,78,11,0.9],"5311975":[76,76,78,12,1.8],"5458763":[68,68,67,8,-0.3],"5458761":[71,71,72,12,0.4],"5314849":[76,77,74,12,0.5],"5105545":[75,77,72,12,1.3],"5461630":[67,68,60,7,-1.5],"5241349":[66,66,61,6,-3.9],"5313140":[67,68,60,5,-4.9],"5458655":[63,63,62,3,-0.9],"5458653":[62,63,61,3,-0.6],"5314833":[66,66,66,8,-1.2],"5241322":[64,64,64,3,-0.3],"5060699":[79,77,86,10,2.0],"5461568":[87,85,90,10,3.2],"5312885":[90,91,89,10,2.7],"5461567":[75,72,85,10,1.7],"5101822":[71,70,75,10,2.9],"5461569":[70,70,70,6,2.4],"5461566":[66,66,66,10,0.9],"5461563":[77,76,82,10,2.0],"5313150":[69,69,71,10,0.1],"5462450":[74,74,75,11,2.8],"5462447":[81,78,89,10,2.1],"5312391":[79,80,76,11,0.2],"5243002":[75,75,79,11,1.3],"5177219":[70,70,72,11,0.9],"5462448":[64,63,65,8,-0.4],"5314642":[70,71,68,10,0.9],"5176207":[81,81,81,10,4.4],"5108086":[72,72,73,11,1.8],"5462449":[67,68,66,4,4.7],"5312314":[70,70,72,11,2.1],"5242982":[83,82,85,10,3.3],"5176206":[67,67,67,9,0.4],"5164368":[90,89,94,11,7.8],"5239838":[93,93,88,11,7.5],"5311502":[87,85,87,11,7.5],"5254159":[89,89,84,11,8.5],"5210802":[84,82,88,11,7.4],"5210957":[85,84,85,11,6.0],"5311529":[66,66,67,6,-2.4],"5351498":[64,64,64,5,-0.9],"5210817":[75,76,71,11,3.7],"5210408":[68,66,71,11,4.2],"5196914":[72,71,73,11,3.2],"5191718":[65,65,65,5,-1.1],"5311766":[62,62,63,1,-0.8],"5311764":[60,60,63,1,-0.3],"5311762":[61,61,64,1,-0.6],"5241373":[69,69,68,8,1.2],"4897678":[66,67,67,4,0.9],"5459260":[62,62,64,2,-0.1],"5459257":[61,61,62,2,-0.1],"5176049":[80,82,75,11,3.5],"5461197":[78,79,75,12,3.2],"5242778":[73,73,75,12,3.4],"5242775":[84,84,79,12,3.5],"5176048":[80,79,84,12,3.2],"5314480":[73,72,76,12,4.0],"5242777":[67,67,65,9,2.0],"5176047":[70,70,69,8,2.3],"5461198":[68,66,72,11,4.0],"5314479":[66,66,64,4,-1.2],"5314478":[63,64,61,5,-1.0],"5454820":[75,77,72,10,1.6],"5107321":[86,85,84,10,5.6],"5101831":[88,85,90,10,7.7],"5176754":[85,83,87,10,7.6],"5308417":[87,85,88,10,6.8],"5314195":[70,71,71,4,1.6],"5454819":[73,73,73,10,4.3],"5353399":[63,63,62,5,-0.6],"5454818":[61,61,62,3,-0.4],"5240369":[67,68,66,2,-2.3],"5120280":[84,85,77,10,8.0],"5461629":[67,67,66,4,2.4],"5144392":[92,94,85,11,4.6],"5101852":[83,83,83,7,0.8],"5144573":[80,80,81,11,3.2],"5241756":[82,82,83,11,4.7],"5054085":[87,87,85,9,3.7],"5316049":[83,84,79,11,4.6],"5176402":[69,68,72,11,1.6],"5347037":[76,74,80,11,4.2],"5339169":[75,75,75,11,3.3],"5144492":[79,82,73,11,3.9],"5314481":[89,90,84,10,3.0],"5210820":[70,70,68,9,0.6],"5455846":[68,69,66,8,3.3],"5459249":[79,77,85,12,8.7],"5313245":[85,85,82,11,9.3],"4838711":[85,83,87,11,9.7],"5459245":[85,86,77,12,9.2],"4895745":[84,83,86,12,9.4],"5459248":[70,71,69,8,2.4],"4895777":[79,79,76,11,9.3],"5459247":[71,71,68,10,4.7],"5313242":[76,76,75,10,8.6],"5239196":[77,75,80,12,7.6],"5314726":[82,84,79,12,-3.1],"5241232":[87,88,83,12,-3.4],"5461762":[72,73,74,12,-4.7],"5243096":[74,77,70,12,-3.2],"5177048":[80,84,74,12,-3.4],"5461765":[68,67,72,12,-3.9],"5241457":[77,78,77,10,-3.9],"5461764":[67,68,61,9,-4.2],"5312187":[70,70,71,11,-5.0],"5176349":[79,81,78,11,-4.4],"5175788":[81,81,82,11,-4.4],"5459979":[81,83,76,8,-3.1],"5174294":[76,78,75,11,-4.6],"5242282":[66,66,69,11,-4.1],"5311914":[67,68,60,9,-4.5],"5312184":[72,74,71,11,-4.5],"5312182":[72,73,71,11,-5.6],"5242281":[70,69,78,7,-3.1],"5044426":[93,90,95,11,10.2],"5210950":[74,73,77,11,8.2],"5242127":[86,87,79,11,10.4],"4869777":[91,90,87,11,10.1],"4845361":[86,86,82,11,10.2],"5177211":[81,80,79,11,10.1],"5106776":[71,71,71,11,7.6],"5290628":[67,67,69,5,1.1],"5177122":[69,69,71,2,5.8],"5325992":[67,67,68,5,-2.9],"5311582":[72,72,74,10,1.0],"5313205":[81,79,86,11,1.1],"5313202":[88,88,87,12,1.2],"5461609":[73,73,75,12,0.1],"5461606":[87,89,80,12,1.3],"5313201":[71,71,72,12,-0.1],"5461607":[71,70,75,12,0.6],"5316281":[76,77,73,12,1.5],"5313204":[69,70,67,12,-0.5],"5460982":[78,77,82,12,3.3],"4869769":[84,81,90,9,3.5],"5176569":[83,81,88,8,3.9],"5109770":[76,75,82,7,4.4],"5101651":[84,84,82,12,5.0],"5239588":[78,77,81,12,3.9],"5177730":[77,75,83,11,4.1],"5177729":[76,75,79,7,3.6],"5460983":[72,71,77,12,4.1],"5241915":[72,72,71,12,4.6],"5176378":[71,70,73,9,3.7],"5242964":[61,61,66,1,-1.5],"5176346":[77,78,74,11,-2.2],"5313558":[80,80,84,10,-1.3],"5243136":[82,84,78,11,-2.0],"5187519":[81,84,75,11,-2.2],"5105463":[73,73,74,11,-2.0],"5459594":[71,71,72,11,-2.7],"5331043":[68,69,60,11,-3.9],"5314734":[74,76,72,11,-2.7],"5313530":[71,73,68,11,-3.1],"5459322":[66,66,68,4,-0.9],"5459419":[61,61,63,1,-0.5],"5175360":[78,77,77,11,10.0],"4915060":[83,81,86,11,9.8],"5106868":[90,88,91,11,10.7],"5105529":[84,83,84,11,9.2],"4432741":[97,98,86,11,9.9],"5239649":[72,72,71,11,5.4],"5239489":[70,70,69,7,3.7],"5108850":[71,71,69,11,4.3],"5242634":[75,76,71,11,9.1],"5241746":[77,76,77,8,10.9],"4873184":[90,89,89,12,6.0],"5238184":[87,87,81,12,5.5],"5101623":[85,86,80,12,6.0],"5060730":[85,86,81,12,6.3],"4873107":[86,88,76,12,6.1],"5331201":[73,73,72,12,3.3],"5107375":[81,80,80,12,5.2],"5174291":[83,85,74,12,6.0],"5313701":[70,71,66,8,-4.0],"5460683":[76,79,70,8,-3.1],"5314461":[73,74,75,12,-2.1],"5241736":[85,86,81,12,-2.0],"5176035":[68,67,74,12,-2.2],"5321119":[73,74,72,12,-2.6],"5242764":[76,79,72,11,-1.4],"5461240":[73,74,74,12,-1.6],"5461238":[72,72,74,12,-1.6],"5176037":[86,87,85,12,-2.0],"5461365":[82,80,84,8,6.5],"5241270":[71,70,73,11,5.1],"5315083":[74,73,77,11,5.4],"5177189":[79,78,80,11,4.7],"5107175":[75,73,84,9,6.6],"5242410":[71,70,75,8,3.1],"5176089":[75,76,75,10,2.7],"5461366":[68,68,68,7,3.7],"5461364":[61,61,63,1,-0.5],"5461363":[73,74,71,9,6.3],"5315087":[62,62,63,3,1.0],"5315085":[63,63,64,3,0.6],"5313953":[83,82,84,11,6.1],"5313272":[76,77,73,11,3.8],"5105675":[65,64,65,8,1.6],"5459310":[69,69,69,10,7.8],"5313214":[79,80,78,12,-0.3],"5109028":[76,77,77,11,0.8],"5459230":[67,68,60,11,-1.2],"5108028":[80,83,72,12,0.0],"4898348":[79,82,75,12,0.1],"5459227":[67,67,67,9,-0.8],"5313207":[69,68,72,10,0.7],"5241670":[75,73,83,12,-0.3],"5459233":[74,74,74,12,-0.3],"5459229":[68,69,67,6,0.4],"5459228":[77,78,78,12,-0.4],"5264278":[72,73,73,11,-1.0],"5217144":[78,78,79,11,-0.2],"4869763":[85,84,90,11,-0.3],"5243100":[73,75,69,10,-1.0],"5175065":[73,74,76,11,0.4],"5316216":[67,68,66,7,1.8],"5250600":[66,66,67,6,-0.8],"5316218":[65,66,60,9,-2.0],"5316215":[62,63,64,1,-0.9],"5316214":[66,66,62,5,-1.5],"5107986":[71,73,69,5,-1.7],"5177175":[69,68,73,7,0.3],"5177174":[93,95,87,12,0.3],"5241741":[73,74,71,12,0.1],"5459449":[69,69,70,11,0.4],"4898259":[69,69,71,9,-0.7],"5314170":[79,80,74,11,4.8],"5312889":[78,77,82,11,5.8],"5460921":[73,74,71,11,2.4],"5313937":[83,83,81,11,5.1],"5107884":[83,82,82,11,5.3],"5176260":[78,77,81,11,6.3],"5460918":[79,80,77,11,7.6],"5313936":[72,71,75,11,7.1],"5311861":[70,70,73,13,-0.0],"5241956":[81,81,84,13,1.1],"5241957":[79,81,75,13,0.7],"5314591":[83,85,78,13,0.5],"5239812":[81,81,81,12,3.1],"5176374":[80,81,76,13,3.2],"5174571":[76,74,82,9,3.1],"5311985":[67,67,68,8,-1.1],"5226072":[76,75,79,13,3.1],"5210838":[78,76,82,13,2.6],"5144494":[68,67,70,13,0.4],"5240972":[74,74,77,6,2.0],"5240613":[78,78,81,7,4.5],"5106879":[71,72,72,4,9.2],"5462462":[76,78,73,12,0.1],"5462459":[74,75,73,12,-1.2],"5462457":[75,77,74,12,-0.3],"5462456":[89,88,91,12,0.2],"5311960":[88,89,79,11,0.3],"5462460":[69,69,70,9,-1.1],"5462458":[74,74,74,12,-1.3],"5462455":[72,73,72,10,-3.2],"5462463":[75,76,77,12,-1.1],"5462454":[70,72,66,7,-0.9],"5314376":[75,75,75,9,0.9],"5460980":[75,76,73,7,1.5],"5460981":[70,70,71,5,2.9],"5459587":[87,87,87,9,-0.4],"5108006":[84,84,83,9,0.2],"5459586":[79,81,77,9,-0.4],"5176318":[75,77,72,9,-0.6],"5107317":[84,87,73,9,-0.1],"5243081":[68,68,70,9,-0.6],"5239656":[66,67,62,4,-1.4],"5459588":[70,71,70,9,-0.8],"5459585":[72,73,70,9,-0.4],"5313212":[68,68,69,9,-0.9],"5177298":[78,77,84,9,3.8],"5177286":[79,77,82,12,3.2],"5455035":[80,80,80,12,4.5],"5106208":[83,82,84,12,3.3],"5105596":[76,77,77,12,4.1],"5455037":[69,69,70,11,3.7],"5314299":[74,72,80,12,4.4],"5314295":[71,72,70,12,6.3],"5112602":[81,80,82,12,4.4],"5238166":[79,80,78,10,-0.9],"4433273":[75,74,80,9,-1.6],"5144375":[91,93,85,9,0.6],"5074087":[79,81,75,10,-0.0],"4873112":[78,77,88,10,-0.9],"5238164":[74,75,75,10,-1.0],"4858606":[77,76,83,7,0.9],"5221327":[78,78,80,10,-0.1],"4711271":[69,68,71,7,0.4],"5241444":[77,78,73,13,-0.8],"4684798":[87,87,86,13,-0.4],"5242262":[84,83,87,13,-0.3],"5241430":[73,75,70,13,-0.9],"5143601":[78,81,74,13,-0.3],"5458402":[65,66,61,8,-2.3],"5179287":[68,68,68,6,1.2],"4872743":[77,77,80,13,-1.1],"5308421":[67,66,69,11,-0.8],"5144106":[75,77,74,13,-0.3],"5313676":[66,66,67,5,0.2],"5314182":[71,72,70,10,2.3],"4895787":[85,85,84,11,2.4],"5061599":[71,71,73,10,4.6],"5238155":[78,78,80,11,2.7],"4848622":[85,84,88,11,1.9],"5460628":[72,72,72,9,3.6],"5312332":[68,68,67,8,0.5],"5460627":[70,71,69,7,4.2],"5312333":[72,72,73,11,2.2],"5312331":[65,64,67,4,4.7],"5105895":[67,67,69,11,1.1],"5105846":[79,80,76,11,2.0],"5369499":[87,84,91,11,8.8],"5174981":[76,77,73,11,4.9],"4610012":[87,85,87,11,8.3],"4711304":[89,89,85,8,8.5],"5060706":[90,93,81,11,7.6],"5458351":[62,63,61,4,-1.1],"5144546":[83,81,85,11,5.6],"5327788":[65,65,62,4,-1.6],"5311506":[72,72,70,5,5.5],"5466586":[63,64,61,4,-0.8],"5312038":[65,65,65,4,-1.2],"5101796":[81,80,80,11,6.3],"5061597":[74,73,81,9,2.9],"5093254":[72,72,72,8,3.3],"5312289":[79,80,80,6,-4.8],"4685647":[76,76,74,7,9.7],"5459468":[72,71,73,6,4.5],"5351296":[61,61,62,2,-0.1],"5108721":[69,70,69,7,3.4],"5082287":[69,69,69,7,2.2],"4896359":[66,66,65,6,0.1],"5243045":[83,86,75,8,3.8],"5176191":[71,71,71,3,9.6],"5313081":[68,67,69,7,6.2],"5239833":[72,71,73,11,6.2],"5311504":[62,62,63,3,-0.3],"5238198":[61,61,63,2,-0.3],"5223184":[62,62,63,3,-0.8],"5174652":[64,64,66,3,-0.7],"5462745":[65,62,68,2,3.8],"5243218":[61,62,63,2,0.3],"4712836":[91,92,84,9,10.9],"5459817":[73,72,76,11,1.8],"5240272":[86,87,84,11,6.2],"5459819":[79,78,83,11,4.8],"5239111":[79,79,80,11,4.8],"4873091":[77,78,71,11,3.5],"5238167":[70,70,70,11,4.5],"5177725":[73,73,72,11,5.0],"5061579":[87,86,88,11,6.3],"5313295":[82,83,78,11,6.6],"5105471":[92,91,89,11,6.9],"5455868":[84,83,85,11,6.6],"5313887":[83,82,83,11,7.9],"5241305":[71,72,71,5,-3.2],"5210803":[88,89,79,11,6.3],"5455866":[68,68,66,6,3.2],"5455864":[79,78,83,11,7.3],"5314821":[68,68,68,10,-0.1],"5241401":[70,69,73,11,6.8],"5181768":[75,75,73,9,7.0],"5460838":[79,81,74,11,0.5],"5243189":[79,79,82,11,0.8],"5460835":[84,85,83,10,1.2],"5175711":[82,83,81,11,0.6],"4823977":[79,82,74,11,-0.3],"5196939":[80,80,82,10,1.0],"5144529":[73,74,69,9,-0.1],"5061587":[70,70,70,11,-1.6],"5460836":[70,70,70,11,0.3],"5313225":[85,85,81,9,8.4],"5061605":[79,78,84,11,7.1],"5313224":[86,87,80,11,8.5],"5241290":[84,83,86,11,8.2],"5107844":[86,85,88,10,8.6],"5456906":[68,68,66,7,0.2],"5314228":[78,77,82,9,8.5],"5313226":[69,68,70,10,2.3],"5313222":[80,79,82,11,7.2],"5241231":[74,75,73,11,8.4],"5210917":[85,83,88,11,7.4],"5105815":[89,89,83,11,7.7],"4873141":[84,85,80,11,7.9],"5238207":[97,97,90,9,6.4],"5060709":[94,95,88,7,6.1],"5455681":[80,80,79,11,6.4],"5262601":[79,78,80,11,6.5],"5243214":[63,61,64,7,0.8],"5174977":[80,78,84,11,7.3],"4702626":[72,73,68,7,4.7],"5455683":[64,64,64,4,-0.4],"5107152":[73,72,75,11,6.4],"5313521":[80,80,80,11,1.5],"5313522":[75,74,76,12,3.4],"5313523":[77,77,78,12,3.5],"5290629":[82,81,84,12,2.9],"4845379":[77,78,75,12,3.6],"5242622":[73,73,71,12,2.2],"5241428":[79,78,80,12,2.7],"5459886":[65,65,61,4,-2.9],"5459885":[66,67,60,6,-1.5],"5313524":[64,65,61,2,-2.0],"5261274":[70,69,73,6,3.4],"5214525":[74,73,79,12,2.9],"5314359":[63,63,64,4,1.2],"5457395":[63,63,61,5,-0.3],"5222153":[66,66,65,6,0.5],"5457394":[64,64,62,6,-0.5],"5457393":[67,67,60,6,-1.2],"5061569":[75,76,75,11,4.6],"5105641":[86,85,87,11,5.7],"5101668":[88,87,89,11,5.2],"4872739":[87,88,81,11,5.9],"4684270":[92,93,87,11,5.8],"5312060":[81,82,75,11,5.7],"5210846":[64,65,60,5,-1.8],"5313550":[75,73,81,11,3.0],"5325986":[72,73,70,11,3.3],"5240523":[62,62,62,3,-0.9],"5312972":[70,71,69,5,4.1],"5174643":[76,77,73,15,0.4],"5314751":[84,84,82,15,1.1],"5241384":[76,78,74,15,-0.4],"5175036":[72,72,75,15,1.4],"5093266":[76,77,76,15,-0.7],"5175359":[73,73,74,15,1.3],"5461750":[72,73,72,14,-1.5],"5174659":[81,84,74,14,3.2],"5457348":[68,68,68,4,-3.0],"5464773":[72,71,73,12,10.1],"5464774":[78,77,78,12,11.0],"5322027":[72,71,76,4,9.7],"5243345":[83,79,90,11,10.2],"5241337":[72,70,77,12,10.9],"5240267":[78,77,77,12,10.6],"5313437":[76,73,81,11,11.4],"5313436":[77,75,81,12,11.3],"5461458":[77,76,79,13,10.9],"5461455":[79,79,79,10,6.3],"5320250":[87,87,80,7,7.5],"5461459":[77,77,76,13,10.1],"5461454":[83,80,85,12,11.5],"5311583":[72,71,73,9,7.6],"5184415":[89,88,88,12,12.5],"5461453":[83,83,78,10,13.7],"5461452":[72,71,73,12,13.2],"5457798":[78,78,81,14,2.6],"5239759":[74,72,80,14,3.3],"5314580":[73,73,74,14,2.3],"5313131":[79,78,83,14,2.4],"5239757":[71,71,71,12,2.2],"5313655":[76,76,79,13,1.6],"5311728":[69,68,69,10,5.5],"5239756":[68,68,67,11,4.7],"5457797":[69,69,69,9,5.4],"5313134":[72,71,77,14,3.6],"5313132":[66,66,68,12,3.3],"5144109":[72,71,74,14,2.2],"5455079":[79,81,78,11,0.1],"5239673":[83,86,75,8,-1.1],"5312135":[74,75,76,8,2.7],"5242906":[74,75,71,11,2.1],"4897700":[79,80,78,11,0.7],"5144128":[80,80,78,10,0.6],"5241496":[81,84,74,8,-1.9],"5105603":[69,69,71,3,3.9],"5314537":[66,65,66,5,4.5],"5176497":[78,78,79,5,3.8],"5107248":[69,67,71,8,6.6],"5184755":[61,62,61,3,-0.8],"5460828":[61,61,64,1,0.1],"5460826":[61,61,62,2,-0.4],"5313926":[61,61,64,3,-0.3],"5241326":[85,87,78,11,-2.3],"5460803":[83,85,80,11,-3.7],"5241241":[81,84,75,12,-2.1],"5176445":[82,83,80,12,-2.5],"5105864":[85,87,80,12,-2.1],"5460804":[68,69,66,11,-0.5],"5460800":[72,73,70,11,-1.1],"4683770":[73,71,81,11,-1.5],"5329424":[69,69,70,9,-0.2],"5254162":[65,64,67,6,0.7],"5176372":[77,78,75,8,4.4],"5081887":[85,85,81,11,9.1],"4685658":[77,74,83,7,7.0],"5105546":[89,89,88,11,9.0],"5095153":[84,85,77,7,7.6],"4684268":[86,86,84,11,8.9],"5186456":[78,79,76,9,8.5],"5144561":[74,74,74,10,8.6],"5142714":[82,80,82,11,8.9],"5061584":[81,80,81,11,7.6],"5312019":[78,78,75,9,6.9],"5101762":[75,76,73,9,9.2],"5314169":[80,80,80,9,0.3],"5241612":[73,73,77,6,0.1],"5460704":[69,69,72,14,1.5],"5314870":[82,83,78,14,1.7],"5144482":[87,85,92,14,2.1],"5460703":[67,65,72,14,1.3],"5314184":[63,60,68,14,0.1],"5175361":[73,72,77,14,1.6],"4897213":[76,75,79,14,1.8],"5458766":[77,73,87,10,3.8],"5177169":[82,80,87,11,3.2],"5313633":[73,74,72,10,3.8],"5176756":[75,74,81,11,1.6],"5108000":[79,81,76,11,2.0],"5458769":[73,74,67,10,0.4],"5174962":[72,72,74,11,2.5],"5458765":[69,67,71,8,2.9],"5312155":[63,64,64,2,1.9],"5174850":[72,72,74,11,2.1],"5241409":[85,85,84,11,6.3],"5176273":[88,87,86,11,7.4],"5177215":[83,84,78,10,6.6],"5107864":[97,97,90,11,6.9],"5105464":[91,92,85,11,7.1],"5152734":[85,86,77,11,6.2],"4888885":[77,77,75,6,7.0],"5460877":[70,71,67,8,-2.4],"5460876":[63,64,60,8,-1.6],"5460875":[65,66,62,8,-0.9],"5144136":[71,71,72,11,2.5],"5060724":[72,72,72,11,1.3],"5313227":[65,66,61,4,-3.6],"5456907":[65,66,60,5,-2.5],"5180916":[74,75,71,9,1.8],"5461349":[72,73,68,10,1.9],"5240393":[79,76,86,10,9.3],"5176799":[91,91,85,10,9.8],"5108091":[89,89,86,10,10.2],"5314563":[78,79,74,10,8.9],"5312336":[79,80,75,10,9.9],"5460688":[68,68,69,9,5.4],"5460686":[71,70,72,10,7.1],"5177678":[71,70,72,10,6.5],"5177677":[73,71,78,10,8.5],"5460687":[72,71,73,10,7.5],"5314560":[68,67,68,7,4.3],"5240018":[70,69,72,10,7.5],"5210785":[75,74,75,10,7.6],"5240509":[77,76,82,11,-4.5],"5176291":[82,78,92,11,-2.8],"4712835":[71,73,68,9,-1.7],"5240664":[83,86,79,11,-3.6],"5187890":[70,70,73,11,-2.3],"5317231":[71,71,72,11,-1.0],"5243110":[66,66,66,7,-3.5],"5176265":[66,67,60,7,-3.8],"5460699":[66,65,68,9,-3.2],"5317316":[65,66,69,9,-6.4],"5314181":[62,63,60,4,-2.4],"5461351":[63,62,65,9,-2.9],"5461348":[66,65,68,9,-0.4],"5461487":[83,81,88,10,4.1],"5142617":[79,80,80,9,1.5],"5461486":[82,83,80,12,2.6],"5313152":[76,75,81,12,4.2],"4432398":[72,73,70,11,2.8],"5461490":[74,73,76,12,3.7],"5174799":[74,74,74,12,6.0],"5461489":[77,77,78,12,2.0],"5314781":[73,73,73,12,3.4],"5241437":[82,79,85,10,6.5],"5144094":[74,74,74,11,2.2],"5462780":[73,72,79,10,2.3],"5462778":[85,86,81,10,2.0],"5174620":[76,77,75,10,2.7],"5152761":[78,76,87,10,2.6],"5101654":[85,86,83,9,3.3],"5462781":[76,76,77,10,2.2],"5462776":[71,72,69,10,-0.9],"5106641":[71,70,73,6,1.1],"4845366":[72,72,73,10,-0.2],"4684267":[71,70,73,9,2.9],"5461570":[67,67,66,6,1.0],"5461565":[64,65,61,5,-1.2],"5314813":[87,88,82,7,2.8],"5458709":[63,63,63,4,-0.3],"5461309":[68,68,65,8,-0.9],"5241361":[66,66,65,6,-2.7],"5177213":[69,70,65,7,0.3],"5144525":[67,67,62,9,-0.7],"5460047":[63,63,61,3,-0.9],"5196931":[89,86,97,10,6.9],"4872740":[82,79,87,10,5.8],"5240529":[75,76,73,11,5.0],"5210837":[76,76,78,11,5.8],"4711255":[96,98,87,11,6.2],"5239562":[74,73,77,7,7.5],"5101798":[84,82,85,11,5.6],"4685668":[71,71,72,11,4.2],"5210912":[78,79,76,11,4.5],"5295577":[76,77,71,11,3.9],"4873111":[74,75,71,11,4.1],"5287474":[84,82,87,10,10.8],"5347090":[88,87,89,10,10.5],"4873209":[95,92,98,10,11.1],"5103630":[85,85,81,10,11.0],"5041937":[88,87,87,10,11.0],"5176309":[75,75,74,8,7.8],"5144150":[81,80,80,10,10.8],"5144476":[70,69,71,9,6.5],"4711256":[81,81,78,10,9.9],"5177116":[76,77,76,10,-5.0],"4432198":[60,60,60,7,-3.6],"5312890":[76,74,83,9,4.5],"5242761":[81,80,83,13,3.5],"5242760":[74,72,82,13,3.4],"5176029":[78,78,78,13,3.7],"5176028":[76,76,75,12,3.8],"5314444":[89,90,82,13,4.0],"5314451":[69,70,67,11,2.8],"5461247":[72,72,73,13,3.3],"5314446":[75,76,71,13,3.4],"5314445":[74,74,72,13,2.9],"5242758":[73,73,76,13,3.9],"5460710":[78,77,83,12,3.4],"5313401":[79,78,80,13,4.7],"5460715":[79,80,79,13,4.4],"5314173":[80,78,85,13,5.7],"5176266":[76,76,76,13,4.6],"5460714":[74,74,73,13,3.8],"4873199":[77,75,80,13,4.1],"5460713":[68,68,70,10,1.1],"5460712":[70,68,74,11,2.5],"5460709":[76,75,81,13,4.2],"5247352":[72,73,68,12,2.7],"5459814":[76,74,78,8,10.1],"5112181":[80,80,79,13,10.0],"5459812":[90,89,88,13,10.6],"5176643":[89,89,88,13,10.2],"5144110":[84,85,80,11,8.5],"5459813":[73,72,73,13,9.3],"5459811":[74,75,71,10,12.0],"5176801":[85,82,89,13,8.3],"5243245":[74,73,75,13,10.9],"5196932":[84,83,85,13,9.9],"5239570":[79,79,76,11,10.5],"4894462":[93,92,89,11,11.1],"5144165":[89,88,89,11,10.4],"5107970":[77,78,75,3,13.7],"5093253":[94,94,89,11,10.9],"5310820":[70,70,69,5,5.1],"5174568":[81,82,76,11,10.4],"5311988":[82,81,81,11,9.2],"5254164":[84,83,82,7,12.2],"5455843":[66,66,66,4,-2.6],"5108092":[78,77,79,10,5.4],"5313184":[74,73,75,10,5.0],"5313181":[71,71,72,10,5.3],"5241607":[79,78,80,10,5.9],"5215269":[76,77,73,10,6.3],"5459161":[69,69,69,9,5.2],"5313183":[76,73,82,10,8.3],"5459162":[69,69,69,8,2.7],"5459159":[69,69,68,10,-0.6],"5459156":[73,73,70,10,5.2],"5459155":[74,73,75,10,6.3],"5252058":[71,71,69,10,4.5],"5313707":[74,74,75,13,4.0],"5313703":[73,73,74,13,4.2],"5175660":[77,78,76,13,3.7],"5458819":[78,80,74,12,4.9],"5107530":[87,87,88,13,4.7],"5327889":[76,76,74,11,4.5],"5327883":[70,71,68,6,6.3],"5458818":[68,67,69,12,3.3],"5471855":[62,62,65,1,-0.5],"5254174":[77,77,77,11,-1.2],"4897515":[83,82,88,11,-2.0],"5176449":[87,89,79,11,-1.2],"5107997":[76,76,80,10,-1.1],"4905250":[85,87,81,11,-1.5],"5113287":[74,75,71,11,-1.1],"4683767":[75,76,77,10,-0.5],"5461289":[73,73,72,11,-1.2],"5458710":[62,62,66,3,-0.5],"5314811":[66,66,67,3,-1.6],"5460747":[65,65,67,2,-2.8],"5460746":[67,67,67,3,2.5],"5313862":[67,68,68,6,-1.4],"5144574":[64,64,65,3,-2.1],"5318081":[71,69,76,11,6.3],"5463673":[72,72,71,9,5.5],"5458403":[60,61,61,2,-2.0],"5323979":[64,65,60,8,-2.8],"5239712":[80,79,83,8,5.9],"5312967":[82,83,78,10,8.9],"5196348":[87,84,92,10,9.2],"5104196":[87,86,87,10,8.8],"4897773":[76,73,86,10,9.6],"5176581":[74,72,78,9,9.0],"5470445":[78,78,77,9,8.6],"5461614":[71,70,76,9,8.8],"5323990":[80,78,84,10,9.5],"5242960":[70,71,69,5,-3.7],"5459517":[66,67,64,6,-3.3],"5239573":[76,74,81,12,6.0],"5177349":[75,74,80,12,6.5],"5461713":[83,82,84,12,6.0],"5313362":[82,83,78,12,6.7],"5177015":[82,80,84,12,5.1],"5461711":[75,73,79,12,6.4],"5314815":[72,72,72,12,7.5],"5313839":[71,70,73,11,6.4],"5313375":[79,78,79,10,8.7],"5174936":[71,71,70,9,5.4],"5314515":[75,75,75,11,3.8],"5313004":[77,78,73,11,4.8],"5144143":[74,74,75,11,2.7],"5314513":[76,76,78,11,2.4],"5241309":[79,81,76,11,2.1],"5458371":[74,74,75,10,3.0],"5238193":[66,65,66,6,3.3],"5458370":[67,67,66,6,2.8],"5458369":[67,67,64,6,1.6],"5458368":[74,74,74,10,2.8],"5314615":[72,72,70,11,4.3],"5176081":[69,69,69,10,3.2],"5459983":[66,66,61,6,-2.3],"5312323":[66,66,66,8,-3.2],"5459982":[60,60,60,5,-3.1],"5308427":[65,64,66,7,-1.8],"5242586":[60,60,60,4,-2.7],"5210978":[72,72,73,8,6.8],"5144522":[87,86,86,10,6.2],"4873181":[80,79,83,10,5.7],"5347035":[82,79,89,10,6.2],"5196877":[86,86,83,10,6.1],"5177233":[89,89,87,10,5.8],"5351837":[73,73,72,10,4.1],"5107880":[74,74,76,6,5.3],"5217193":[74,74,75,8,5.5],"5210844":[66,66,67,3,-1.2],"4711266":[77,79,72,10,5.5],"5455081":[68,67,71,7,0.7],"5313859":[71,72,71,6,4.1],"5312137":[63,63,66,2,0.3],"5312136":[66,65,68,4,1.1],"5248301":[72,72,73,6,11.2],"5239609":[63,63,65,4,-1.0],"5107280":[67,67,69,5,9.0],"5175173":[68,67,68,5,5.9],"5312006":[75,77,70,6,9.4],"5242266":[66,66,66,3,1.6],"5312338":[79,77,85,10,-1.1],"5241843":[75,75,75,10,-0.6],"5215271":[82,83,80,10,-1.3],"5033017":[79,81,74,10,-1.1],"4684628":[81,85,71,9,-0.7],"5311528":[70,71,69,8,-5.3],"5254322":[68,68,68,9,-4.2],"5105860":[71,72,68,10,-2.9],"5458714":[67,68,66,6,-5.6],"5313073":[60,63,60,8,-6.2],"5175397":[74,76,69,8,-1.8],"5105612":[77,78,77,10,-1.5],"5314333":[70,70,70,11,1.6],"5174316":[70,70,69,11,2.8],"5461672":[67,67,67,3,0.6],"5241061":[86,88,83,7,-2.9],"5312052":[66,67,64,4,-4.4],"5315575":[68,67,71,8,-1.5],"5192142":[88,87,89,10,0.6],"5176075":[79,78,86,10,0.5],"5241605":[83,79,90,11,4.1],"5107524":[86,83,90,11,4.7],"5242608":[78,78,77,11,3.3],"5241606":[84,85,80,11,4.2],"5175672":[81,81,81,11,4.1],"5459884":[74,74,71,10,2.9],"5459881":[73,73,71,11,3.6],"5241604":[75,76,74,11,3.1],"5241602":[71,72,69,11,2.5],"5174579":[81,80,83,12,2.9],"4712861":[71,71,72,12,0.6],"5240285":[84,84,86,12,1.3],"5177367":[82,83,81,11,2.8],"4845380":[76,76,79,11,-0.4],"5461357":[71,71,72,12,2.4],"5461355":[73,75,70,10,-5.2],"5241316":[80,81,77,12,2.0],"5240641":[75,73,82,12,4.3],"4897873":[69,67,76,9,1.0],"5458767":[64,64,64,3,-0.7],"5458764":[72,71,74,9,2.3],"5144115":[82,83,81,12,3.3],"5106449":[81,79,88,10,2.6],"5176315":[89,92,78,11,6.0],"5176076":[77,78,73,12,3.7],"5105607":[77,77,80,11,2.1],"5176736":[86,86,82,12,6.0],"5172343":[72,72,72,10,3.5],"5144145":[70,70,68,11,4.9],"5454821":[63,63,64,4,0.4],"5345510":[62,62,61,4,-0.2],"5221320":[69,69,70,9,-1.4],"5174455":[74,76,70,12,4.3],"5144491":[72,71,74,12,3.4],"5312346":[71,71,71,10,8.7],"5239814":[72,71,75,11,8.1],"5241909":[78,76,80,10,9.5],"5106049":[73,72,74,10,7.1],"5312325":[74,73,76,11,8.0],"5461695":[74,73,76,10,7.6],"5461693":[70,69,73,9,10.5],"5239884":[74,72,78,10,9.1],"5144549":[73,73,73,11,9.4],"5106699":[83,82,86,9,7.4],"5460833":[65,66,61,5,-2.4],"5144470":[66,66,67,5,-2.8],"5241614":[70,70,71,3,5.5],"5105538":[81,79,85,11,5.8],"5105588":[75,74,78,11,4.4],"5239637":[76,75,77,11,5.3],"5142708":[87,88,77,10,6.2],"4895740":[87,88,84,11,6.7],"5316047":[82,81,83,11,5.4],"5311935":[71,71,71,11,4.8],"5210911":[84,83,86,11,7.0],"5101830":[65,66,65,3,-1.0],"4685688":[62,62,64,3,-0.4],"5258493":[69,69,68,8,3.5],"5176186":[83,83,80,11,6.7],"5101848":[63,63,65,4,-0.2],"5241647":[77,77,76,8,3.6],"5314757":[76,76,73,12,6.3],"5313454":[80,82,74,12,5.7],"5313182":[89,89,87,12,7.8],"5239628":[82,82,83,12,6.1],"5459917":[86,85,82,12,12.2],"5176753":[72,70,81,10,6.8],"5459921":[83,83,77,12,7.8],"5459919":[83,83,78,12,11.3],"5313545":[65,64,65,7,0.9],"5460762":[67,67,66,6,4.8],"5243273":[79,74,93,9,-0.6],"5239788":[81,82,79,12,3.4],"5461521":[77,78,75,9,-3.0],"5461520":[80,79,82,12,2.7],"5239657":[80,82,77,12,2.5],"5461522":[75,73,81,12,2.3],"4895779":[80,79,83,12,2.8],"5461525":[66,67,65,5,-1.2],"5461524":[64,64,61,4,-2.1],"5461523":[72,71,74,10,0.9],"5313637":[64,65,61,4,-1.5],"5313328":[77,78,75,12,2.8],"5106707":[78,80,73,12,2.8],"5313945":[71,70,72,9,6.9],"5458814":[90,89,94,11,3.0],"5313661":[85,88,77,12,2.3],"5217197":[81,80,83,11,1.8],"5458817":[78,79,76,12,2.8],"5239791":[77,79,72,12,3.1],"5327896":[65,65,66,2,-2.4],"5313659":[66,67,65,7,-1.2],"5313355":[69,69,71,8,4.9],"5458815":[66,66,66,4,-3.2],"5313660":[68,68,69,8,2.5],"5239792":[75,76,71,12,1.9],"5107282":[79,80,77,11,1.1],"4711274":[67,67,64,8,0.3],"5460111":[68,69,69,8,-1.8],"5460110":[66,66,66,3,-2.1],"5240585":[65,65,61,3,-1.2],"5460109":[64,64,62,3,-1.2],"4873154":[73,75,67,8,-2.3],"5314462":[68,68,61,10,-2.8],"4873191":[68,69,68,6,2.9],"5176418":[86,86,86,15,0.1],"5109020":[80,81,78,15,-0.5],"5461772":[71,72,70,12,0.3],"5241413":[77,78,75,15,0.7],"5177052":[85,88,74,15,-0.6],"5314672":[65,66,61,4,-3.4],"5241637":[76,77,75,15,-0.1],"5241412":[66,67,62,7,-2.9],"5461771":[69,70,69,8,-0.1],"5461770":[72,73,68,8,-4.2],"5461769":[77,79,72,14,-2.6],"5177053":[63,64,61,4,-3.6],"5109018":[74,75,73,14,0.1],"5457805":[76,76,79,12,-1.7],"5457801":[79,82,74,12,-3.0],"5457800":[81,82,80,12,-1.6],"5313145":[71,70,77,9,-0.7],"5243004":[81,78,88,10,0.5],"5457802":[70,68,76,12,-1.9],"5241003":[75,75,79,11,1.1],"5313143":[65,65,61,9,-0.9],"5174669":[69,69,70,11,-4.6],"5243252":[80,82,78,12,-2.3],"5177253":[76,76,80,12,-2.3],"5176268":[76,77,77,12,-2.5],"5316248":[70,72,65,12,-1.3],"5254207":[78,79,81,12,-2.3],"5240688":[64,64,64,10,-1.3],"5455001":[71,71,72,11,-2.0],"5454999":[71,72,70,12,-1.4],"5214644":[69,69,68,8,4.1],"4685653":[74,74,77,12,1.5],"5311929":[73,72,74,9,6.3],"5310821":[64,64,62,4,-1.3],"5239554":[69,70,69,8,3.7],"5313668":[70,70,72,5,0.2],"5239545":[66,67,60,7,-7.0],"5240981":[71,73,68,8,-1.5],"5313513":[62,62,63,3,0.0],"5458110":[63,63,64,3,-0.1],"5142360":[78,74,89,11,-1.2],"5313547":[83,84,79,11,-0.2],"5242943":[78,77,83,11,-0.7],"5239828":[85,86,85,11,-0.4],"5108059":[84,87,76,11,-0.6],"5458740":[67,67,61,7,-3.5],"5313551":[76,78,71,11,-0.4],"5239902":[61,62,60,10,-2.9],"5458741":[66,66,66,11,-2.4],"5312176":[75,77,72,11,-1.1],"5222131":[72,74,69,11,-1.7],"5455095":[66,66,66,5,-2.3],"5107999":[65,66,60,4,-2.6],"5455094":[66,66,64,5,-2.7],"5311920":[68,69,66,7,-3.0],"5313159":[77,76,79,10,10.1],"5239644":[81,79,86,10,10.8],"5313672":[76,75,78,9,9.7],"5177232":[82,80,82,10,10.3],"4894453":[82,79,85,10,9.6],"5461746":[64,64,66,4,2.5],"4898338":[73,72,75,9,9.8],"5461747":[77,76,76,8,11.0],"5314674":[70,69,71,5,8.5],"5176443":[83,80,88,8,9.1],"5457336":[81,82,77,12,4.9],"5311846":[89,88,91,12,5.1],"5311844":[88,85,94,12,5.4],"5176232":[87,87,85,12,5.4],"5150404":[90,90,89,11,6.1],"5144157":[66,66,64,8,-1.2],"5106205":[74,74,73,12,3.2],"4894460":[65,65,62,5,-1.0],"5222140":[67,67,66,9,-1.2],"5457334":[61,62,61,5,-0.7],"5457333":[63,63,62,5,-0.6],"5312387":[63,62,66,7,-1.2],"5239714":[71,72,70,12,1.1],"5174984":[74,74,74,12,3.4],"5080790":[82,82,82,12,4.8],"4711267":[70,71,67,10,-1.5],"5458768":[62,62,65,4,1.0],"5107278":[79,77,85,10,5.6],"5455696":[83,80,88,10,4.7],"5237444":[82,81,84,10,5.0],"5152729":[82,80,86,10,4.7],"4712832":[89,90,82,10,5.6],"5312040":[68,68,69,9,3.1],"4896620":[85,84,83,10,4.9],"5237434":[78,77,78,10,4.9],"5461457":[71,71,71,9,14.8],"5311584":[71,71,70,7,14.9],"5461649":[74,75,73,14,-0.3],"4711295":[84,85,82,14,-1.1],"5461654":[76,79,72,13,-3.0],"5461648":[70,71,69,14,-1.7],"5176209":[84,87,76,14,-0.4],"5461651":[76,77,74,14,-0.4],"5175372":[76,76,77,11,1.5],"5313087":[73,75,70,14,-1.5],"5106684":[72,73,72,14,0.2],"5239709":[83,81,90,11,-1.5],"5061607":[78,78,79,11,-1.3],"5462428":[76,78,74,11,-1.4],"5462425":[78,80,76,11,-1.3],"5313875":[91,94,81,11,-1.4],"5462429":[62,61,65,2,-1.2],"5462426":[66,66,65,7,-2.4],"5313876":[62,63,63,2,-1.3],"5462427":[68,67,71,8,-2.1],"5313877":[65,66,62,9,-1.6],"5313874":[67,68,66,11,-1.7],"5313559":[67,67,68,6,2.6],"5250013":[66,66,67,5,4.9],"5461580":[73,72,74,6,6.0],"5105975":[72,71,77,9,-0.0],"5314755":[67,67,66,5,-2.0],"4693724":[77,78,77,11,-3.9],"5459972":[76,74,86,7,-3.0],"5459970":[70,70,69,11,-3.8],"5322661":[81,82,84,11,-3.1],"5243399":[78,79,80,10,-5.5],"5459968":[75,75,77,11,-3.8],"5107412":[67,67,69,9,-3.7],"5242274":[69,71,66,11,-3.1],"5459971":[68,68,68,11,-4.8],"5459969":[73,75,72,11,-3.2],"5312171":[69,70,69,11,-2.8],"5107789":[67,67,68,11,-4.7],"5332074":[68,67,71,2,6.9],"5458760":[70,70,69,9,-1.0],"5308439":[69,68,71,8,3.3],"5313013":[65,64,66,4,-0.6],"5210404":[69,69,68,4,-1.3],"5142721":[65,65,65,4,-0.7],"5458831":[68,68,67,4,-1.9],"5313011":[63,63,63,4,-0.7],"5312256":[93,91,93,13,8.9],"4682856":[84,84,82,13,8.0],"5108811":[80,81,76,13,7.9],"5105672":[92,92,88,13,8.9],"4912455":[89,90,80,12,9.0],"5144387":[73,72,74,13,6.9],"5107470":[70,70,70,13,6.1],"5312259":[68,68,69,3,0.4],"5311849":[65,65,66,7,-2.5],"5210410":[78,78,75,13,7.4],"4872727":[81,80,79,13,8.3],"5312353":[78,76,83,12,3.4],"5177526":[78,76,85,12,5.4],"5243155":[86,86,85,12,5.0],"5186673":[82,83,78,12,4.4],"5176798":[81,83,75,8,5.5],"5459551":[80,80,78,12,4.2],"5312356":[64,64,66,2,-1.8],"5239586":[71,71,71,11,2.6],"5459552":[67,67,67,3,-3.1],"5312036":[71,71,70,11,2.5],"5459553":[64,65,62,2,-2.0],"5459550":[69,69,68,11,1.2],"5459549":[76,76,74,11,3.3],"5312351":[63,63,61,4,-1.6],"5311917":[67,66,68,6,-2.5],"5242407":[70,71,68,12,2.4],"5239584":[64,65,64,2,-2.1],"5176759":[65,65,67,2,-2.0],"5313561":[90,90,86,11,8.2],"4684795":[86,86,83,12,5.5],"5315084":[79,78,82,13,6.6],"5314364":[78,78,79,13,6.3],"5177250":[84,84,80,11,7.4],"5462480":[75,75,75,11,-0.5],"5462478":[83,82,85,13,5.3],"5462476":[81,81,78,13,6.4],"5313169":[79,79,76,10,5.6],"5093264":[68,68,69,8,5.3],"5239674":[65,65,66,2,3.4],"5460834":[62,62,61,3,-0.4],"5241234":[85,87,78,12,3.6],"5037880":[88,88,87,12,5.5],"5241491":[78,79,75,12,4.8],"5177121":[80,81,76,12,5.9],"5175589":[89,89,86,12,6.2],"5460793":[72,72,70,8,8.1],"5313906":[61,61,63,1,-0.1],"5176196":[79,79,77,12,6.8],"4898114":[68,68,69,9,2.7],"5460790":[75,76,71,12,3.8],"5460789":[60,60,63,1,-0.1],"5313905":[77,77,79,12,5.6],"5241772":[72,71,76,8,6.9],"5460917":[69,68,70,7,7.3],"5460919":[68,67,69,8,7.7],"5314179":[68,68,67,6,-0.4],"5240519":[79,79,78,12,3.0],"5108951":[79,81,74,12,3.1],"5176370":[82,82,82,12,3.1],"5174613":[81,81,82,12,3.9],"4685662":[83,82,85,12,3.6],"5458435":[70,70,68,12,0.7],"5314746":[66,65,68,12,-0.2],"5242423":[77,76,80,12,3.4],"5182581":[75,75,78,12,2.7],"5458436":[70,70,70,10,1.4],"5458434":[77,77,77,12,2.4],"5240908":[62,63,61,4,-1.1],"5461286":[61,61,63,2,-0.1],"5461285":[61,61,62,2,-0.1],"5181769":[69,68,71,5,6.3],"5362525":[65,64,66,6,1.1],"5175368":[84,85,79,10,4.1],"5174672":[76,75,79,10,3.7],"5311890":[79,80,78,10,3.6],"5243101":[90,92,84,10,4.4],"5239713":[79,78,83,10,4.0],"5176763":[84,84,83,10,4.1],"5280952":[68,68,69,9,-0.9],"4869778":[84,84,82,10,3.5],"4684733":[72,73,71,10,1.5],"5176160":[75,74,78,10,9.8],"5215270":[80,81,76,10,5.9],"4895783":[84,83,88,11,5.2],"5345014":[82,82,80,11,5.1],"5252600":[76,77,73,10,6.1],"5105820":[83,83,84,11,5.1],"5312163":[72,71,76,10,3.5],"5240971":[75,74,80,11,4.9],"5174599":[68,67,69,8,5.2],"5144103":[74,73,73,11,4.5],"5093252":[74,73,77,11,3.9],"5314517":[77,75,84,9,2.6],"5221321":[90,90,86,10,8.9],"5311740":[72,74,68,6,5.3],"5238222":[89,88,93,12,-2.1],"5313072":[77,79,72,12,-2.3],"5241454":[82,84,78,12,-2.1],"5176795":[84,86,80,12,-2.2],"5176149":[74,75,73,12,-2.0],"5175066":[69,69,72,5,-3.2],"5106670":[71,71,76,11,-0.9],"5144382":[69,69,72,8,-3.2],"5107357":[65,66,65,6,-1.9],"5315598":[70,70,71,5,7.9],"5243058":[86,88,76,9,4.9],"4873143":[67,64,70,9,3.3],"5174815":[80,82,78,11,-1.8],"4593139":[77,77,80,12,-2.3],"4838717":[93,95,88,11,-1.6],"5315245":[85,86,84,12,-2.1],"5242278":[79,83,71,12,-1.9],"5175712":[72,73,70,12,-2.6],"5101821":[67,67,68,12,-2.9],"4711264":[76,76,77,12,-2.0],"5455857":[67,68,60,8,-4.6],"5455856":[65,66,60,6,-4.1],"4838708":[69,70,69,11,-2.2],"5313264":[65,66,60,6,-4.3],"5457803":[65,64,66,8,-0.1],"5457799":[66,65,69,10,-3.1],"5175797":[70,71,73,11,-3.7],"5240620":[70,70,69,9,6.2],"5176673":[74,74,74,7,-1.5],"5460701":[72,71,76,9,2.8],"5177353":[78,78,78,11,11.7],"5103628":[74,74,75,7,8.5],"5313438":[71,68,77,5,9.4],"5464775":[67,67,66,5,5.2],"5106783":[69,69,68,9,9.6],"5312385":[70,71,70,10,1.1],"5459646":[68,69,67,6,-0.5],"5459645":[67,68,67,6,-0.5],"5312390":[75,73,81,7,2.5],"5107222":[69,69,71,6,-4.4],"5459996":[65,65,65,3,-3.2],"5312324":[64,64,66,3,-3.6],"5459995":[65,65,65,3,-1.9],"5242588":[66,66,65,4,-3.2],"5314643":[80,79,82,8,3.9],"5314326":[88,86,90,11,2.8],"5313656":[84,85,83,11,1.6],"5241452":[83,84,82,11,2.1],"5107963":[76,76,78,10,1.9],"5460128":[70,70,71,10,-0.8],"5313836":[68,68,69,11,1.5],"5313838":[71,72,68,11,-0.6],"5313837":[68,67,71,7,-1.2],"5210836":[67,67,67,9,-2.4],"5176347":[80,83,74,11,3.1],"5313903":[68,69,66,8,-1.3],"5142735":[81,81,80,10,6.6],"5175662":[74,72,78,10,6.6],"5242130":[79,80,73,10,6.4],"5144473":[85,84,87,10,7.1],"5144108":[93,93,88,10,7.8],"5312079":[78,76,83,10,6.3],"5241754":[83,83,79,10,7.3],"5107866":[80,79,83,10,7.2],"5243130":[79,79,82,10,6.7],"5144158":[66,67,61,6,-1.7],"4873144":[75,74,78,8,2.6],"5455865":[69,70,68,5,-0.5],"5176272":[68,68,68,6,3.7],"4898377":[70,69,70,5,8.0],"5455863":[65,65,61,5,-1.4],"5313725":[66,66,67,6,-0.5],"5326563":[66,66,66,5,-1.3],"5240541":[61,62,61,3,-0.7],"5315032":[67,68,67,4,-2.3],"5337597":[64,63,67,3,-0.9],"5107781":[60,61,61,2,-1.0],"5105608":[62,62,62,3,-0.6],"5315566":[64,64,63,2,-0.3],"5152726":[61,61,62,3,0.2],"5312291":[60,61,63,1,-0.2],"5183923":[62,62,64,5,-1.2],"5239488":[64,65,61,7,-0.2],"5240685":[67,67,69,1,0.6],"5458682":[77,78,76,11,1.5],"5327865":[83,83,81,11,1.7],"5241608":[88,89,84,11,2.2],"5239836":[73,72,75,10,2.4],"5183293":[79,78,86,11,1.8],"5142716":[72,73,70,11,2.5],"5313376":[79,78,82,6,2.3],"5241611":[76,74,85,11,1.6],"5464743":[76,76,75,10,6.5],"5464742":[90,87,94,10,5.9],"5464739":[78,79,76,10,6.9],"5312315":[89,88,88,10,7.3],"5180837":[91,90,89,10,7.3],"5175763":[78,75,84,9,7.6],"5240614":[76,76,74,10,7.1],"5175404":[76,76,74,10,6.5],"5174289":[70,70,69,10,7.9],"5313654":[69,70,61,6,-4.0],"5313567":[67,68,65,6,-4.3],"5240910":[62,63,60,6,-2.8],"5460066":[66,66,66,6,-1.3],"5460065":[69,69,69,7,-1.8],"5460062":[67,66,69,3,0.7],"5460060":[62,63,62,5,-1.1],"5176083":[60,60,69,7,-5.1],"5460096":[78,79,74,9,2.3],"5460093":[75,76,77,11,1.8],"5308470":[89,89,88,11,2.1],"5254332":[87,86,87,11,1.8],"5240745":[80,83,76,11,1.5],"5460097":[70,70,67,9,1.1],"5313663":[69,71,67,5,-5.0],"5254331":[82,83,79,10,0.6],"5460098":[67,67,67,9,0.3],"5240746":[71,73,68,11,-0.3],"5458644":[73,74,73,10,-2.8],"5458643":[76,78,74,8,-0.7],"5240999":[84,86,79,10,-2.5],"5144135":[79,79,84,10,-2.2],"5108983":[81,83,78,10,-2.1],"5175409":[77,79,74,10,-1.0],"5174297":[63,63,66,6,-4.1],"5458642":[69,70,67,10,-3.4],"5458641":[64,65,60,8,-2.1],"5458638":[78,77,80,9,-0.5],"5328797":[67,67,69,10,-1.5],"5461685":[75,74,82,11,1.4],"5241910":[75,77,73,15,2.3],"5461686":[83,84,77,15,2.2],"5314779":[79,79,78,15,2.3],"5312976":[80,81,79,15,1.7],"5248277":[78,78,75,14,3.5],"5461688":[70,70,69,13,2.4],"5241641":[72,73,70,13,2.0],"5101782":[75,75,75,15,2.3],"5313269":[73,75,70,7,-0.8],"5313688":[64,65,65,1,-1.2],"5314484":[69,69,74,12,-1.1],"5311751":[79,81,77,12,0.6],"5174851":[83,82,84,12,1.2],"5313170":[64,61,69,12,0.2],"5239624":[80,80,81,12,0.6],"5107259":[75,77,72,12,0.1],"5107197":[74,74,74,12,3.6],"5455012":[70,70,71,10,-3.6],"5313157":[61,61,64,2,-0.4],"5313156":[61,61,62,2,-0.3],"5241005":[61,61,62,2,-0.3],"5457349":[66,66,68,4,-0.3],"5311906":[67,67,62,7,-0.9],"5174947":[75,75,75,12,4.2],"5105833":[78,79,73,12,4.1],"5177694":[89,89,88,9,5.2],"5177148":[86,84,92,12,3.6],"5311734":[87,85,89,12,2.1],"5314297":[70,71,71,12,1.2],"5248294":[70,70,71,9,4.5],"5281347":[88,86,89,11,10.2],"5210824":[78,76,80,11,8.9],"5196946":[88,88,85,11,10.6],"5196370":[89,89,83,11,11.0],"5060708":[95,98,80,11,10.7],"5456498":[70,72,67,7,6.0],"4894236":[73,72,75,11,7.8],"5239599":[72,71,71,10,8.2],"5240353":[82,81,81,11,9.9],"5234959":[74,73,75,11,8.6],"5037872":[73,72,75,11,7.8],"5240020":[65,65,66,5,0.3],"5455699":[64,64,65,3,-0.4],"5310624":[62,62,61,4,0.3],"5461604":[65,65,64,2,0.9],"5461603":[68,68,68,8,1.3],"5461602":[62,61,66,1,-0.9],"5246872":[64,64,66,1,-1.2],"5240617":[60,60,64,1,-1.2],"5461288":[61,61,61,4,-1.3],"5222133":[64,63,66,8,-1.3],"5462709":[79,78,80,10,5.8],"5314538":[79,80,78,10,5.8],"5176392":[79,79,77,10,7.1],"5462712":[77,75,84,10,6.2],"5462711":[85,87,79,9,6.5],"5462715":[70,69,70,7,5.3],"5462710":[69,69,67,8,2.9],"5176190":[78,75,85,7,5.6],"5107301":[76,75,77,10,5.8],"5462716":[72,71,75,10,5.2],"5462714":[65,65,65,4,-1.4],"5462713":[70,70,70,9,5.3],"5311907":[65,65,65,4,-1.5],"5311905":[63,63,64,5,-0.7],"5196940":[63,63,61,5,-1.1],"5174781":[62,62,61,4,-0.4],"5243086":[82,81,84,11,3.6],"4711260":[83,81,87,10,1.2],"5314227":[77,77,79,11,3.6],"5314226":[86,84,90,11,3.4],"5105600":[83,83,83,11,3.0],"5459592":[71,71,69,11,4.6],"5142324":[72,70,75,11,4.7],"5459591":[69,69,68,11,6.0],"5105889":[82,83,80,11,4.0],"5459323":[62,62,65,2,-1.2],"5313724":[63,63,65,2,-1.5],"5461612":[66,66,65,4,0.3],"5461610":[65,65,61,3,-1.3],"5250439":[65,65,64,3,1.9],"5460972":[68,69,68,4,5.9],"5314772":[64,63,65,4,3.6],"5113388":[73,72,77,7,7.2],"5241916":[65,65,66,4,-0.5],"5210796":[69,68,70,3,-3.6],"5060684":[83,81,87,11,6.8],"5240524":[84,85,78,11,7.1],"5457345":[84,82,87,11,6.7],"5314535":[88,89,81,11,6.7],"5117648":[94,90,96,11,6.8],"5457346":[77,76,77,11,4.4],"5311900":[76,77,73,10,5.6],"5210965":[75,76,73,11,5.0],"5312014":[77,78,73,11,6.4],"5215268":[67,68,64,8,0.0],"5210807":[73,75,68,11,2.9],"5142730":[68,69,67,7,1.1],"5241318":[66,65,68,4,0.0],"5459820":[61,61,64,3,0.9],"5459818":[65,65,61,3,-0.1],"5315584":[69,69,69,5,9.8],"5458639":[62,62,62,2,-0.6],"5460916":[66,66,66,1,-1.7],"5460914":[65,65,67,1,-1.2],"5460915":[63,63,66,1,-1.2],"5460912":[66,66,66,2,-1.9],"5281371":[71,70,70,9,6.0],"5239785":[75,75,75,3,11.2],"5459916":[70,70,68,7,8.6],"5313200":[72,72,70,11,2.2],"5176812":[69,69,70,11,3.7],"5105844":[72,72,71,5,9.3],"5171688":[85,83,88,12,6.8],"5101691":[73,73,73,12,5.8],"5315804":[71,70,73,12,7.3],"5314285":[84,82,87,12,6.8],"5241648":[88,88,83,12,6.2],"5460770":[71,69,73,12,7.5],"5460769":[71,71,72,11,7.2],"5176385":[68,68,68,11,2.7],"5144119":[80,81,76,10,8.2],"5460768":[68,68,67,8,4.1],"5315805":[76,76,77,12,5.9],"5241410":[64,64,65,4,2.8],"5241407":[69,69,68,8,2.8],"5326456":[62,63,62,2,-0.6],"5457373":[66,67,66,6,-1.5],"5245624":[83,83,82,10,5.6],"5196962":[78,77,84,11,5.4],"5174624":[80,81,77,11,5.4],"5179085":[86,85,89,11,6.3],"5144373":[81,80,82,11,6.3],"5196959":[66,65,66,9,3.7],"5176193":[88,87,88,11,5.4],"4869781":[76,74,83,11,6.1],"5327784":[71,71,70,5,4.4],"5458724":[75,77,72,4,1.3],"5457364":[62,62,65,2,-0.5],"5329574":[67,67,67,8,2.1],"5176177":[67,67,67,8,-1.1],"5176063":[73,75,71,7,-3.6],"4685686":[82,82,82,6,-3.1],"5455039":[69,70,69,4,5.6],"5315574":[62,62,62,2,0.9],"5175857":[82,81,86,13,-2.8],"5458751":[78,79,75,13,-3.5],"5312599":[74,75,75,12,-1.8],"5262995":[73,74,75,13,-2.6],"4873101":[80,82,81,13,-3.1],"5312602":[66,67,66,9,-3.3],"5241709":[66,66,68,13,-2.9],"5458748":[71,73,68,11,-3.1],"5312600":[63,64,65,2,-1.4],"5241710":[60,60,66,8,-3.7],"5175855":[68,68,68,7,-6.1],"5175854":[69,70,67,5,-2.6],"5175853":[65,66,61,9,-4.2],"5312058":[61,61,62,2,-0.9],"5239837":[62,63,62,2,-0.9],"5144496":[60,60,63,1,-0.3],"5142710":[89,88,89,11,7.8],"5174609":[88,84,94,11,7.2],"5142609":[84,82,84,11,6.9],"5060712":[87,89,78,11,7.3],"4683944":[77,78,72,11,6.1],"5242126":[75,73,83,11,6.7],"5106041":[67,67,69,6,2.6],"5312258":[84,84,80,9,8.1],"5311526":[72,72,71,11,5.7],"4845373":[82,84,74,11,7.3],"5313888":[78,78,84,11,-0.5],"5313886":[85,87,83,11,0.2],"5313883":[90,90,89,11,0.8],"5241429":[74,74,75,11,1.2],"5241387":[73,74,74,11,1.2],"5461331":[72,74,68,11,-1.2],"5175971":[66,64,68,7,2.5],"5461332":[74,74,78,11,-0.5],"5461328":[63,65,60,3,-3.5],"5461327":[69,71,67,10,-2.2],"5313885":[63,64,61,4,-1.1],"5460928":[73,72,75,7,4.2],"5313129":[61,61,63,1,-0.2],"5459920":[71,70,74,6,8.4],"5459918":[62,62,63,3,1.1],"5177682":[62,62,62,3,1.1],"5119172":[61,61,63,3,1.2],"5455038":[68,68,69,8,2.8],"5177676":[64,63,65,5,2.8],"5239579":[74,74,76,11,0.7],"5458318":[85,85,83,11,9.0],"5312025":[96,95,91,11,9.4],"4838723":[79,79,80,11,6.7],"5458321":[75,76,73,11,8.1],"5105801":[81,83,75,11,8.9],"5458320":[79,79,74,11,9.1],"5312027":[66,66,66,6,2.4],"4703644":[69,70,68,11,5.2],"5462782":[67,67,67,4,-1.5],"5458691":[85,83,92,8,1.0],"5458694":[78,79,79,10,2.1],"5313033":[74,75,74,10,2.1],"5241323":[77,76,84,9,0.2],"5191010":[75,76,76,9,0.1],"5101834":[79,78,79,10,2.5],"5240513":[68,68,69,7,0.8],"5458692":[67,67,66,6,-1.4],"5313035":[75,75,74,10,1.4],"5241257":[69,68,71,9,0.6],"5174801":[69,68,70,8,-0.5],"5176396":[65,65,65,5,1.5],"5464740":[70,71,68,3,3.1],"5175393":[71,71,69,8,6.4],"5464741":[60,60,63,1,-0.2],"5328515":[65,65,65,4,2.9],"5312319":[64,63,66,3,1.6],"5241236":[62,62,64,3,1.9],"5239748":[84,84,85,7,3.0],"5313662":[81,80,81,8,8.1],"5313215":[68,69,67,10,-3.6],"5176950":[85,83,91,9,-4.5],"5317514":[82,86,75,10,-4.6],"5242556":[77,78,78,10,-3.7],"5176672":[79,81,77,10,-4.5],"5460740":[63,64,64,2,-1.1],"5174796":[72,75,68,9,-6.0],"5174632":[73,73,74,8,-5.8],"5460739":[63,63,65,3,-2.2],"5460738":[60,60,62,1,-0.6],"5314491":[67,67,67,10,-3.7],"5241668":[61,62,66,9,-4.4],"5177049":[76,77,77,10,-4.4],"5101677":[72,75,67,10,-4.0],"5240411":[84,82,87,6,10.7],"5311759":[88,89,85,11,6.4],"5095154":[82,82,77,11,5.8],"5174982":[88,87,87,11,6.5],"5313054":[85,86,78,11,5.8],"5187600":[97,94,96,11,6.4],"5292612":[67,67,67,11,1.7],"5196966":[67,68,67,8,0.7],"5175021":[82,81,82,11,4.7],"5144166":[77,76,79,9,4.9],"5254169":[74,74,74,11,3.5],"5326946":[64,65,60,6,-1.1],"5326945":[62,62,61,6,-1.1],"5326287":[68,69,66,7,-1.4],"5195075":[81,82,76,11,5.0],"5241435":[83,82,84,10,6.0],"5117582":[78,78,77,13,6.5],"5460883":[84,85,78,13,6.8],"5241913":[77,76,80,13,5.0],"5144104":[86,86,84,13,6.6],"5460886":[76,76,74,13,5.3],"5313055":[78,77,79,11,6.5],"5241537":[69,70,68,6,3.0],"5144141":[78,78,78,13,6.9],"5175042":[73,74,70,13,3.9],"4897857":[73,72,73,12,4.7],"4869779":[80,80,81,13,5.7],"5107899":[83,85,79,10,-1.0],"4896925":[70,71,70,9,-1.2],"4873098":[69,67,73,7,8.7],"5461692":[80,79,82,9,9.1],"5176311":[81,78,88,12,0.1],"5460757":[80,79,83,12,1.0],"5313873":[92,93,86,12,1.3],"5313872":[76,77,76,12,-0.3],"5313870":[75,74,79,12,1.1],"5460759":[75,76,71,12,1.3],"5460758":[74,73,76,12,0.7],"5180868":[66,66,67,3,-0.8],"5313871":[64,64,62,7,-0.3],"5313868":[71,71,69,9,1.4],"5105578":[74,76,70,12,-0.0],"4685650":[78,77,82,12,0.7],"5176757":[77,74,85,11,3.7],"5313575":[83,82,86,12,4.3],"5311827":[77,75,83,11,4.4],"5144089":[88,85,94,12,3.5],"4896921":[74,73,75,12,3.0],"5460971":[69,69,68,8,-2.0],"5250204":[62,62,61,3,-1.5],"5194058":[76,75,76,9,3.0],"5107167":[69,68,68,9,3.2],"5460970":[67,67,69,7,3.7],"5460969":[76,73,84,10,4.8],"5176786":[61,61,62,3,-1.1],"5312601":[73,74,74,12,-2.3],"5313151":[77,79,73,8,-1.8],"5314337":[75,74,80,9,0.0],"5105646":[79,79,80,10,2.1],"5242638":[85,83,90,10,1.5],"5107325":[78,77,84,10,2.2],"5101649":[78,79,77,10,1.5],"5455043":[72,71,74,10,1.9],"5455045":[61,60,65,7,2.2],"5455040":[67,65,71,10,2.6],"5240584":[68,68,70,10,2.3],"5238163":[71,71,74,10,1.8],"5461593":[72,73,72,12,-1.2],"5107885":[70,71,69,10,-4.4],"5314820":[77,78,77,12,-1.7],"5313910":[82,84,76,12,-1.9],"5177702":[75,77,75,12,-1.4],"5461596":[85,84,87,12,-1.9],"5461595":[63,64,63,4,-1.5],"5461599":[61,61,63,4,-1.7],"5461598":[67,68,60,11,-2.7],"5461597":[74,74,73,12,-2.3],"5461594":[72,72,72,12,-2.8],"5315586":[83,82,87,12,-1.3],"5314819":[62,65,60,5,-4.5],"5239630":[77,75,83,12,4.2],"5313504":[83,81,89,12,4.7],"5313171":[86,86,85,12,5.2],"5174569":[77,77,79,12,5.3],"5106715":[93,94,90,12,5.0],"5459978":[66,66,67,4,6.7],"5459976":[70,70,68,8,2.8],"5312180":[68,68,67,7,3.2],"5312179":[73,73,73,10,3.1],"5459977":[65,63,66,6,4.9],"5242276":[73,72,75,10,6.9],"5311845":[61,62,62,2,-0.4],"5240526":[70,70,70,7,3.7],"5457372":[62,62,61,3,-0.6],"4895737":[68,68,69,2,4.0],"5107252":[67,67,68,8,0.2],"5455044":[66,66,67,3,3.9],"5324103":[62,62,63,3,1.4],"5458718":[63,64,63,5,-0.4],"5458717":[63,64,61,5,-0.4],"5239603":[79,79,80,12,0.3],"5174853":[77,77,79,12,-0.4],"5241074":[87,90,76,12,0.1],"5176305":[81,84,77,12,0.4],"5176303":[76,78,74,12,-0.5],"5455823":[68,69,62,6,-2.2],"5455819":[74,75,73,12,0.4],"5313162":[67,67,65,9,-2.1],"5455820":[71,73,68,12,-0.0],"5241414":[73,74,71,12,-0.5],"5462743":[66,65,68,2,-2.5],"5325988":[65,65,66,3,-2.5],"5313452":[64,65,61,2,-2.1],"5461248":[62,62,62,3,-0.3],"5176027":[63,63,63,4,0.3],"5314448":[61,61,62,3,-0.2],"5314447":[64,64,62,4,0.1],"5457865":[62,62,61,4,-0.2],"5351307":[61,61,63,2,-0.2],"5210864":[62,62,63,3,-0.3],"5239598":[62,62,62,4,-0.4],"5313324":[67,67,65,3,-0.3],"5313327":[66,67,62,5,-2.3],"5459574":[63,64,60,7,-2.7],"5239834":[73,74,73,9,-0.6],"5175354":[80,77,89,9,-1.7],"5313847":[82,81,86,8,-0.8],"5312326":[70,71,72,9,-1.7],"5107474":[75,78,72,9,-0.7],"5461282":[82,84,78,7,-2.2],"5461280":[69,70,67,6,0.4],"5238231":[61,61,61,4,0.3],"5325987":[66,66,66,4,1.2],"5461281":[66,67,66,4,1.4],"5461279":[80,82,77,7,-2.5],"5242596":[76,76,77,8,-0.3],"5332174":[71,70,72,7,4.1],"5240258":[61,60,64,1,0.0],"5311269":[62,62,65,2,-0.2],"5175054":[64,65,63,6,-2.5],"5175746":[67,68,60,4,-3.4],"5314733":[67,67,68,4,4.5],"5242123":[78,80,72,11,7.2],"5462481":[64,65,60,9,-2.3],"5462479":[68,69,60,9,-3.4],"5462477":[72,74,66,8,-1.6],"5461519":[71,71,71,5,5.3],"5311267":[70,70,69,7,3.8],"5174807":[72,72,73,6,2.6],"5101808":[79,82,71,11,2.3],"5458671":[72,72,72,8,3.1],"5460624":[77,75,87,10,-0.3],"5460623":[77,75,84,10,-1.0],"5460622":[76,76,78,10,-1.1],"5313292":[85,88,78,10,-0.2],"5222132":[88,89,83,10,-0.0],"5313511":[71,72,71,10,-1.4],"5237344":[78,79,75,9,2.9],"5460626":[75,75,76,10,-1.2],"5317319":[68,68,71,9,-0.1],"5312050":[73,74,72,10,-0.4],"5461236":[72,72,72,7,-0.6],"5460894":[71,72,70,12,-0.8],"5314308":[86,86,87,13,-0.3],"5174642":[68,68,70,4,-2.6],"5460887":[75,76,79,9,-3.4],"5312450":[89,89,89,13,-0.4],"5460892":[73,71,80,13,-0.9],"5314592":[82,83,80,13,-0.4],"5460893":[73,73,75,13,-0.3],"5312448":[70,70,74,11,1.0],"5144090":[67,68,68,13,-1.9],"5183810":[82,81,82,12,3.8],"5313100":[75,75,77,12,4.6],"5215425":[84,86,77,8,3.0],"5109789":[84,84,84,12,4.3],"5075230":[78,79,76,10,3.6],"5241069":[85,85,82,11,4.8],"5311897":[76,76,76,12,4.2],"5041940":[69,69,70,11,2.5],"5147928":[82,82,79,12,4.7],"4869768":[80,81,77,12,4.4],"5461334":[77,77,78,5,-2.3],"5461335":[64,64,63,4,-1.7],"5460791":[71,71,72,5,-1.2],"5460792":[60,60,63,1,-0.0],"5455849":[62,63,62,4,0.7],"5313238":[63,63,62,4,0.7],"5241610":[75,76,73,9,0.7],"5466859":[66,66,67,8,-1.2],"5458681":[66,67,66,9,-0.7],"5293245":[68,68,69,7,-0.3],"5459648":[65,65,64,4,-1.2],"5312286":[64,64,63,5,1.7],"5459985":[67,67,67,5,-2.0],"5313101":[68,68,68,8,2.3],"5458450":[69,69,68,7,4.5],"5458451":[66,66,65,6,2.3],"5458449":[64,64,65,4,2.0],"5190922":[64,64,67,1,2.2],"5108799":[75,77,72,8,1.3],"5174602":[62,62,63,3,-0.2],"5117584":[65,64,66,5,-0.3],"5311902":[65,64,67,4,-0.5],"5458809":[61,62,62,3,-0.1],"5462538":[70,70,68,7,-1.2],"5462537":[65,66,60,5,-2.2],"5462536":[66,66,66,4,-3.7],"5149079":[62,62,64,1,-0.5],"5314191":[66,66,67,5,4.4],"5242923":[62,62,64,3,2.4],"5240539":[82,77,90,12,7.9],"5075625":[93,95,86,12,7.7],"5214635":[93,91,93,12,7.8],"5095152":[90,88,97,12,7.7],"4869770":[87,88,79,12,7.0],"5110117":[76,77,71,11,5.0],"5105865":[73,72,73,12,5.8],"5044386":[74,75,70,9,2.3],"5459489":[67,67,67,5,-1.2],"5459488":[69,68,69,8,3.6],"5312302":[61,61,62,3,-0.2],"5312301":[65,65,62,5,-1.0],"5145712":[81,82,75,12,6.9],"5106235":[67,67,68,6,0.4],"4816087":[67,68,64,6,-0.8],"5312449":[64,63,66,3,-2.4],"5314496":[65,65,65,4,4.4],"5314495":[64,64,65,4,4.7],"5243246":[63,63,64,3,2.1],"5313223":[63,64,60,4,-2.5],"4684838":[88,87,89,10,1.3],"5314323":[70,70,72,10,0.5],"5241374":[88,90,79,10,1.6],"5189546":[78,79,75,10,0.6],"5106247":[89,90,85,10,1.6],"5462474":[63,63,65,2,-0.8],"5247933":[66,66,66,5,-3.1],"5243240":[70,70,68,8,-0.7],"5176792":[68,69,66,10,0.0],"5107366":[61,61,61,2,-1.2],"5462475":[64,64,65,7,-2.0],"5314544":[63,64,62,2,-2.0],"5314543":[66,67,65,9,-1.2],"5243239":[64,64,64,2,-1.5],"5176308":[68,69,65,10,-1.0],"5176194":[63,64,61,3,-1.7],"5312903":[79,80,76,13,6.5],"5312902":[80,79,84,13,6.9],"5327895":[78,78,76,13,6.6],"5239763":[84,84,82,13,7.1],"5175850":[79,79,80,13,7.0],"5327892":[67,66,68,7,4.4],"5458808":[66,66,67,7,4.7],"5458807":[77,79,72,13,7.3],"5327890":[69,70,67,7,5.9],"5312898":[72,72,70,11,5.5],"5239766":[74,73,76,13,6.8],"5175851":[73,73,72,13,9.1],"5243053":[78,76,80,9,7.7],"5243034":[71,70,71,10,5.8],"5460734":[83,82,84,11,2.7],"5313852":[85,87,78,12,2.1],"5176352":[87,88,82,12,2.8],"5176312":[73,74,71,4,7.1],"5105454":[86,88,79,11,2.8],"5313854":[77,79,72,12,1.0],"5177297":[70,71,70,12,1.0],"5176354":[83,85,76,12,1.2],"5241395":[69,70,68,12,0.5],"5177248":[72,73,71,12,0.6],"5107170":[82,81,83,12,6.7],"5144147":[89,89,86,12,6.3],"5175591":[79,79,79,12,6.3],"5144111":[79,80,75,12,6.4],"5102618":[82,82,80,12,5.8],"5458339":[71,70,73,11,5.0],"5061582":[70,70,69,10,4.9],"5312035":[73,71,76,12,6.3],"5292603":[83,84,75,12,7.0],"5101658":[80,81,76,12,6.1],"5461194":[67,66,69,3,-1.8],"5461196":[64,64,61,4,-0.2],"5314486":[64,63,65,5,0.2],"5241735":[68,68,67,6,1.8],"5314487":[64,64,64,5,-0.5],"5459975":[75,77,72,6,1.9],"5312178":[67,66,68,9,0.6],"5210813":[73,75,72,8,-2.5],"5312427":[71,70,75,12,1.4],"4711280":[69,68,71,9,5.1],"5313368":[78,81,73,12,3.0],"5312425":[77,74,85,12,2.7],"5196911":[79,79,78,12,1.7],"5459652":[68,68,70,6,0.9],"5459650":[69,68,71,11,3.0],"5313146":[76,76,77,12,2.8],"4873194":[73,72,76,12,3.0],"5459651":[64,65,64,4,0.5],"5459649":[70,70,69,11,2.7],"5316314":[74,74,74,11,3.5],"5312344":[77,76,81,12,2.4],"5172339":[69,69,69,12,2.5],"5210407":[73,72,73,8,4.9],"5323930":[66,66,67,4,-1.6],"5454779":[60,60,63,1,-0.1],"5287512":[72,72,73,6,6.6],"5176286":[62,63,62,3,-0.6],"5313892":[72,73,72,6,1.8],"5461330":[62,62,64,2,-0.7],"5313889":[69,69,68,6,-2.5],"5241433":[61,61,62,3,-0.4],"5464872":[78,77,80,8,2.4],"4848641":[78,79,79,9,1.7],"4713885":[71,70,75,9,1.6],"5176176":[79,79,81,9,1.4],"5106667":[69,65,78,6,2.1],"4683783":[69,70,69,2,-2.9],"5248579":[70,70,72,9,2.6],"5176179":[71,70,77,8,1.2],"4895759":[70,68,76,9,1.3],"5241638":[65,65,65,3,0.3],"5241895":[63,63,62,6,0.9],"5238187":[83,85,76,13,-1.9],"5143921":[85,86,81,13,-2.3],"5184903":[79,81,75,13,-1.4],"5176400":[80,81,84,13,-1.8],"4433275":[73,74,74,13,-2.1],"5458422":[69,70,68,13,-1.4],"5142712":[83,83,83,12,-2.1],"5458419":[71,72,72,7,-4.2],"5314740":[73,74,71,13,-2.5],"5458762":[63,64,62,4,-2.1],"5170078":[80,81,78,9,1.1],"4858609":[80,79,83,9,1.5],"5241070":[77,76,83,9,1.8],"5105981":[81,81,82,9,1.2],"4683786":[82,80,86,6,1.1],"5458674":[68,69,68,7,-0.4],"5458673":[66,66,66,9,-0.8],"5107189":[68,68,67,9,0.8],"5105470":[66,66,67,2,2.1],"5458675":[68,69,68,6,-0.7],"5313274":[69,70,69,9,-0.1],"5240356":[77,77,78,8,1.2],"5175391":[74,75,72,9,1.2],"5144500":[66,66,67,6,-1.4],"5142732":[68,68,68,8,-0.8],"5313003":[69,68,71,7,2.2],"5455082":[65,60,70,6,3.5],"5313296":[66,66,67,5,4.6],"5314229":[68,68,69,3,0.2],"5241713":[67,68,61,5,-0.5],"5308448":[68,68,67,8,2.2],"5311974":[65,65,62,3,-0.4],"5037877":[63,63,61,4,-1.1],"5461358":[77,77,79,14,6.0],"4897606":[78,75,88,14,5.1],"5243381":[85,85,83,14,5.5],"5177140":[71,70,74,5,4.8],"5106044":[72,72,75,7,0.8],"5315593":[72,70,74,10,7.0],"5315592":[77,75,81,14,5.5],"5176649":[69,69,71,4,-2.1],"5461360":[78,75,84,11,7.2],"5461359":[79,78,78,12,4.8],"5105660":[74,74,75,14,5.3],"5323976":[64,65,64,4,-2.5],"4873186":[65,65,65,4,-1.9],"5459539":[65,65,66,3,-1.4],"5323977":[68,68,67,4,-2.0],"5243037":[66,66,65,4,-2.1],"5176171":[67,67,64,6,0.6],"5144527":[67,67,66,4,2.8],"5311948":[66,66,64,5,0.5],"5175355":[65,65,64,3,1.2],"5383765":[67,68,68,5,-2.2],"5460002":[65,65,65,6,0.2],"5459997":[64,64,62,6,0.2],"5237433":[62,61,65,3,-0.2],"5325144":[69,68,70,3,3.5],"5461611":[78,80,71,4,2.7],"5174858":[84,86,80,10,1.3],"5314796":[87,86,89,11,4.9],"5176181":[79,80,73,11,5.4],"5242592":[76,75,79,11,4.5],"5239594":[76,77,73,11,4.4],"5177193":[84,84,85,11,5.1],"5458757":[75,74,79,11,4.6],"5458754":[66,66,66,7,1.0],"5241422":[74,74,75,10,4.0],"5458753":[68,68,67,9,1.7],"5458752":[74,75,72,11,2.2],"5107164":[75,75,74,11,3.7],"5460625":[65,65,60,6,-1.4],"5329578":[66,66,69,3,9.4],"5313679":[68,68,68,8,4.1],"5460084":[62,62,63,3,0.5],"5460083":[62,62,62,3,0.7],"5175955":[75,75,76,11,3.0],"5175954":[81,78,89,11,3.6],"5241728":[80,81,78,11,3.1],"5241725":[76,75,81,11,3.1],"5061572":[83,82,85,11,4.0],"5313718":[68,67,68,7,2.9],"5241726":[66,66,66,6,4.1],"5309815":[75,73,80,11,4.8],"5313716":[67,68,66,8,-0.2],"5308419":[78,80,73,11,3.3],"5175953":[66,65,68,11,3.4],"5243039":[75,78,69,11,-1.8],"5243042":[84,84,82,11,-1.1],"5314506":[73,72,79,11,-2.6],"5243041":[67,66,69,11,-1.5],"5176077":[80,80,80,11,-0.9],"5459529":[70,69,73,11,-0.4],"5243040":[71,71,72,11,-0.8],"5459531":[73,73,74,11,-0.9],"5459528":[76,78,74,11,-1.4],"5314503":[69,70,69,11,-0.5],"5465880":[68,68,70,6,1.9],"5458198":[66,67,60,8,-1.1],"5308463":[63,62,64,7,-1.8],"5105444":[76,76,74,11,6.8],"5177301":[70,70,72,2,-0.2],"5144479":[79,78,80,11,9.3],"5142731":[94,92,93,9,9.8],"5105643":[90,90,82,11,10.2],"5351295":[63,62,63,5,0.4],"5210400":[68,69,67,6,1.1],"5060685":[87,84,88,11,8.2],"4897438":[89,90,84,11,10.3],"5281379":[69,68,69,8,3.6],"5314225":[88,89,79,11,9.7],"5240262":[65,64,66,5,0.9],"5210809":[63,63,61,5,1.0],"5142733":[75,75,72,11,7.4],"4848630":[79,79,77,9,10.0],"5176111":[60,60,63,1,-0.4],"5109787":[74,74,76,5,5.6],"5311752":[75,75,77,11,1.8],"5455011":[69,69,69,10,5.3],"5460736":[66,66,66,4,-2.3],"5460735":[66,66,68,3,-2.8],"5460737":[65,66,60,6,-3.6],"5176353":[66,66,65,3,-2.4],"5314550":[73,74,72,6,-0.8],"5315247":[75,74,79,12,5.6],"5315246":[81,82,77,12,5.8],"5462502":[68,67,70,11,1.6],"5312164":[86,87,80,12,6.3],"5164367":[83,83,81,12,6.4],"5462505":[73,72,73,12,5.0],"4711303":[73,74,70,11,4.2],"5462504":[65,66,60,6,-1.9],"5462503":[76,77,74,12,6.4],"5316220":[74,74,75,12,5.1],"5315244":[63,63,61,6,-1.5],"5225519":[64,65,60,6,-1.5],"4895786":[80,77,87,11,6.5],"5308420":[61,62,61,3,-0.6],"5174638":[64,65,60,6,-2.1],"5178209":[67,67,67,6,1.1],"5313669":[90,90,89,10,0.8],"5312350":[76,76,78,10,-0.2],"5312348":[79,79,79,11,-1.0],"5312340":[75,76,74,11,-0.6],"4848623":[73,75,71,10,-2.6],"5460605":[80,80,83,11,-0.7],"5180677":[67,67,67,8,-2.6],"5460602":[74,76,72,11,-1.8],"5312345":[73,73,73,11,-1.4],"5176773":[69,67,72,10,-0.5],"5459596":[67,67,68,2,-3.0],"5243044":[61,61,63,7,-2.0],"5459595":[68,69,66,5,-4.0],"5459593":[64,63,66,3,-2.3],"5461354":[70,71,69,10,2.1],"5462499":[68,70,60,8,-6.2],"5463671":[67,67,68,3,7.1],"5243212":[90,89,90,11,6.7],"5144153":[81,81,78,10,6.5],"5102798":[84,83,85,11,6.6],"5176681":[85,84,87,10,6.8],"5174661":[88,89,83,11,6.8],"5351304":[63,63,63,2,-0.9],"5351303":[68,68,68,8,3.2],"5351290":[72,71,72,11,3.9],"5311889":[75,75,75,11,4.3],"4685659":[77,78,74,11,5.8],"5454837":[63,63,64,2,-0.4],"5144567":[72,72,71,10,1.6],"5125192":[74,72,80,11,5.1],"5105530":[63,63,62,2,-0.4],"5314765":[61,61,64,1,0.6],"5369489":[61,61,62,2,-0.2],"5459178":[75,75,74,9,3.7],"5313194":[65,65,61,6,-2.2],"5280901":[64,64,64,3,-1.3],"5462484":[66,68,60,4,-3.9],"5462483":[61,61,62,2,-0.4],"5462482":[63,63,65,2,-0.7],"5242577":[63,63,62,4,-0.9],"5186554":[66,66,65,3,-1.8],"5461456":[76,75,76,10,14.8],"5311579":[72,71,74,11,9.2],"5327911":[69,69,66,5,4.0],"5210968":[83,80,88,12,8.5],"4873219":[82,77,92,12,8.4],"5210865":[84,80,89,12,8.0],"5144495":[92,92,88,12,9.3],"4684634":[90,91,84,11,9.3],"5217192":[86,85,86,9,9.2],"5176046":[70,70,70,11,4.5],"5174952":[84,82,87,12,7.4],"4873146":[85,84,84,12,9.6],"4869739":[76,74,82,7,5.0],"5106651":[61,62,61,3,-0.7],"5458775":[65,66,60,3,-2.4],"5254177":[64,65,64,3,-1.8],"4873115":[69,69,69,6,-0.1],"5459438":[73,73,73,6,3.9],"5311499":[69,69,69,5,8.1],"5105605":[64,64,66,4,1.9],"5241732":[73,73,74,5,5.0],"5182416":[67,67,67,9,3.1],"5455078":[66,65,66,5,5.9],"5455076":[71,71,69,10,6.1],"5455074":[70,68,72,11,7.3],"5174566":[60,60,63,1,-0.1],"5240419":[61,62,63,1,-0.5],"5313899":[80,83,74,11,-2.3],"5182084":[85,85,86,10,-1.2],"5461326":[84,81,92,11,-1.2],"5313897":[70,69,72,11,-2.6],"5313893":[89,90,85,11,-1.2],"5313896":[67,66,67,10,-0.7],"5313894":[60,60,62,2,1.1],"5247864":[68,68,70,9,-0.0],"5182079":[63,63,61,5,-0.2],"5182078":[71,71,73,11,-3.3],"5182077":[64,63,65,5,1.9],"5313898":[71,72,71,11,-0.8],"5247860":[72,73,70,10,0.2],"5241001":[85,88,76,8,1.8],"5458693":[64,64,65,4,-0.3],"5460801":[64,64,66,4,0.9],"4433210":[63,64,64,2,-0.9],"5239487":[69,68,70,5,7.2],"5458310":[62,62,64,3,-1.1],"5310770":[64,63,67,3,-1.9],"5176068":[62,62,62,3,-0.6],"5311892":[67,68,65,4,-3.1],"5243018":[65,66,64,4,-2.0],"5315594":[69,68,73,8,7.5],"5311977":[63,63,62,4,-0.8],"5248297":[68,69,60,5,-2.2],"5351497":[62,62,64,4,-0.4],"5326288":[62,63,61,4,-1.0],"5311940":[63,63,62,3,0.1],"5241535":[68,68,68,4,6.4],"5196879":[77,78,73,4,6.6],"5174800":[77,76,77,11,5.4],"5313911":[94,91,94,11,6.3],"5105821":[90,90,87,11,5.9],"5105816":[84,84,82,11,5.7],"5105658":[81,79,85,11,4.9],"5241689":[81,78,88,11,4.9],"5240387":[72,71,73,11,2.7],"5313068":[67,67,65,7,1.9],"5242908":[73,73,72,11,4.4],"5107860":[71,71,71,7,2.1],"5239802":[65,65,65,2,-1.5],"5240033":[88,84,95,11,6.8],"5460814":[78,79,76,11,6.2],"5239886":[77,74,87,8,5.1],"5243093":[80,79,84,11,6.7],"5241000":[84,85,76,10,7.3],"5460815":[64,65,61,3,-1.1],"5240026":[69,69,69,10,4.2],"5176447":[72,72,72,9,5.3],"5114447":[72,71,75,11,5.1],"5460812":[64,64,61,4,-2.2],"5460813":[72,71,75,11,4.7],"5239633":[68,66,71,8,5.7],"5105972":[73,73,73,10,6.1],"5176175":[61,61,64,2,-0.7],"5238191":[62,62,63,1,-0.5],"5460756":[67,67,68,7,0.2],"5461356":[67,67,68,2,-3.0],"5314497":[67,67,67,2,-4.2],"5240515":[67,66,68,6,4.8],"5093265":[75,78,70,11,-0.1],"4873163":[71,72,71,9,-0.7],"5105974":[76,77,75,11,1.7],"5196876":[89,90,84,11,1.1],"5106265":[79,79,81,10,0.8],"5458616":[70,71,71,7,1.2],"5240521":[70,71,69,11,1.7],"5061576":[75,75,75,11,0.1],"5061592":[76,76,77,10,-0.5],"5312039":[77,78,75,11,1.2],"5311911":[70,70,73,6,0.5],"5189001":[77,76,79,11,1.2],"5329577":[64,64,61,5,0.6],"5101787":[65,65,65,5,0.6],"5108143":[66,65,68,6,6.9],"5177732":[84,87,79,9,-1.2],"5462511":[86,88,76,9,1.7],"5101774":[70,71,70,4,-3.8],"5241472":[68,68,66,5,-2.6],"5459532":[64,64,61,5,-0.9],"5459530":[66,66,67,7,-2.0],"5314504":[62,61,67,7,-0.6],"5174940":[64,64,62,4,-0.2],"5242926":[77,75,82,7,6.4],"5460094":[68,66,72,1,6.6],"5254335":[68,68,67,4,-4.1],"5238192":[70,71,69,8,0.3],"5177043":[67,68,61,11,-0.1],"5461751":[68,68,67,6,1.3],"5176683":[69,69,69,14,-0.0],"5461749":[60,60,60,9,-3.0],"5461748":[65,66,61,6,-1.9],"5314505":[70,72,67,6,0.5],"5461681":[78,78,79,11,5.7],"5107441":[77,76,79,11,7.1],"5314773":[78,79,77,10,8.4],"5114198":[74,72,80,11,6.6],"5108892":[79,78,81,10,5.9],"5461684":[79,79,78,11,7.2],"5314818":[68,68,70,3,10.6],"5105485":[72,70,79,11,7.2],"5461682":[70,69,72,11,4.0],"5461679":[66,66,66,6,4.2],"5314532":[70,70,69,9,7.0],"5242609":[67,66,66,6,5.3],"5106659":[83,84,79,10,8.3],"5311518":[60,61,63,1,-0.4],"5176771":[66,66,67,7,4.7],"5455260":[62,62,63,3,-0.8],"5241653":[66,66,60,6,-3.1],"5144137":[63,63,65,3,-0.7],"5458759":[61,61,63,2,-0.2],"5312296":[62,62,62,3,-0.4],"5242989":[88,84,93,10,2.4],"5105453":[80,79,79,10,3.0],"5174629":[77,78,73,10,1.9],"4711281":[88,88,84,10,3.7],"4683697":[75,74,81,10,3.3],"5455100":[70,70,68,10,2.7],"5312995":[70,70,69,10,1.5],"5314208":[82,82,82,10,3.5],"5312997":[70,69,73,10,0.9],"5312016":[65,64,68,3,2.3],"5093142":[94,96,85,12,8.9],"5149078":[90,87,93,9,8.1],"5105836":[85,82,89,10,9.2],"5041954":[89,90,81,12,8.7],"4869764":[88,88,84,12,8.1],"5292584":[76,76,75,12,7.3],"5244505":[74,74,75,9,5.8],"5311987":[73,72,75,12,7.3],"5106236":[74,74,73,12,6.4],"5101827":[69,69,69,11,1.6],"5458774":[61,61,62,3,-0.8],"5458656":[75,74,77,5,-1.4],"5313851":[62,63,61,3,-1.0],"5313549":[62,62,65,2,-0.9],"5149116":[78,81,72,9,2.0],"5101768":[74,74,75,7,1.7],"5174998":[65,66,61,3,-3.0],"5458226":[61,61,63,1,-0.3],"5458224":[60,60,63,1,-0.1],"5239658":[60,60,63,1,-0.1],"5313515":[70,70,70,6,2.2],"5175017":[65,65,65,8,-3.5],"5459512":[65,60,68,8,2.3],"5462500":[67,68,67,5,-5.1],"5462494":[66,66,67,4,-2.9],"5314584":[64,64,63,3,-1.4],"5176337":[65,65,66,1,-0.9],"4433286":[79,80,79,4,-3.2],"5460139":[65,65,65,3,-1.8],"5460137":[61,62,61,3,-1.2],"5460134":[61,62,61,5,-3.8],"5460133":[68,69,67,5,-1.9],"5107754":[61,61,63,1,-0.3],"5142624":[64,64,62,5,0.8],"5312042":[77,76,80,10,5.1],"5210974":[61,61,65,1,-0.2],"5458413":[60,60,63,1,-0.5],"5456490":[61,61,62,2,-0.2],"5311996":[61,61,63,2,-0.2],"5174808":[65,66,65,2,-0.6],"5459439":[63,62,66,2,1.1],"5311947":[63,63,64,1,-0.2],"5243027":[68,68,68,4,1.6],"5077373":[86,83,89,7,10.1],"5312162":[71,72,69,6,3.1],"5458780":[73,73,72,8,5.2],"5329575":[72,74,69,6,3.6],"5462757":[68,67,69,5,0.0],"5462755":[69,69,68,6,0.9],"5107700":[69,68,70,4,5.2],"5314325":[61,62,60,4,-1.9],"5242624":[62,62,61,6,-1.1],"5314317":[64,64,61,6,-1.2],"5314318":[64,64,62,4,-0.8],"5314314":[63,63,61,5,-1.6],"5314312":[65,65,61,5,-1.6],"5314311":[63,63,61,6,-0.8],"5458700":[65,65,65,3,4.2],"5351292":[68,68,68,6,7.8],"5108148":[84,85,76,7,8.9],"4845388":[84,84,81,8,8.6],"5458721":[63,63,62,4,0.2],"5455516":[61,61,63,1,-0.2],"5105549":[64,65,60,3,-2.5],"5313665":[66,67,67,4,-4.4],"5327894":[71,71,71,5,6.4],"5176252":[68,69,66,3,-3.8],"5314557":[67,66,68,7,0.7],"5314556":[61,61,63,3,-0.2],"5313514":[67,67,67,4,2.1],"5243109":[73,74,72,4,-0.6],"5314628":[66,66,62,5,-3.3],"5314617":[66,66,62,4,-4.8],"5243279":[63,62,67,3,-4.1],"4905252":[69,69,70,7,5.7],"5313580":[68,68,70,4,8.1],"5313579":[78,77,80,11,6.1],"5240907":[82,79,86,11,8.1],"5462524":[74,72,77,11,9.4],"5176059":[79,79,79,11,5.2],"5462527":[75,75,73,10,7.4],"5462525":[71,70,74,6,10.5],"5313576":[80,80,76,11,4.6],"5462528":[71,70,73,7,9.9],"5462523":[80,82,73,9,10.9],"5242971":[74,73,77,11,5.4],"5457355":[65,65,66,5,-1.2],"5311931":[63,64,61,4,-0.8],"5311930":[64,64,66,4,-1.5],"5455826":[61,62,61,3,-3.5],"5455821":[65,66,62,4,-2.6],"5313174":[68,68,69,4,10.7],"5459158":[66,66,68,4,6.2],"5459461":[69,70,67,6,-0.4],"5461714":[66,64,67,6,3.4],"5461712":[67,68,67,6,4.7],"5241911":[72,72,70,7,7.2],"5241627":[67,67,67,6,7.6],"5181402":[66,66,65,6,3.5],"5105534":[71,71,71,10,3.7],"5293244":[67,66,67,8,2.0],"5310822":[63,63,66,3,0.4],"5210811":[70,71,69,7,3.8],"5312312":[83,83,81,8,3.7],"5137653":[74,73,79,3,11.5],"5461752":[64,64,65,1,-0.8],"4683629":[69,70,69,3,-0.8],"5458300":[68,67,69,9,-0.4],"5311888":[69,69,66,6,-0.1],"5144139":[79,79,79,9,8.9],"5313036":[64,64,66,2,-1.4],"5313037":[62,61,67,2,-1.4],"5291864":[67,67,67,6,2.8],"5175760":[73,74,73,10,-4.0],"5314583":[63,63,63,2,-0.8],"5175364":[67,67,67,4,0.5],"5459160":[64,64,63,2,0.6],"5105649":[84,84,85,7,-2.5],"5240031":[65,65,65,3,-1.7],"5240035":[62,62,63,3,-2.0],"5240032":[62,63,60,4,-1.4],"5460604":[67,67,66,6,-1.2],"5242937":[90,89,91,11,-1.5],"5176465":[69,69,70,11,-0.4],"5185239":[74,74,77,11,-1.0],"5175665":[79,80,77,10,-0.7],"5175028":[74,75,76,11,-0.6],"5455111":[71,72,70,11,-0.9],"5455109":[74,73,80,11,0.1],"5455113":[77,78,73,11,-0.5],"5455110":[60,60,64,10,-1.0],"5462545":[74,72,82,10,-0.6],"5240537":[63,60,70,11,1.2],"5313144":[80,80,82,11,1.6],"5280926":[68,68,72,9,-1.9],"5243388":[73,74,73,10,2.1],"5462543":[68,67,71,9,0.0],"5241426":[67,65,71,11,1.4],"5240880":[81,83,76,11,1.8],"5221329":[72,72,73,11,2.6],"5462540":[72,71,75,11,2.4],"5321953":[66,67,65,7,-0.8],"5247441":[61,61,61,5,-3.6],"5314180":[66,68,60,6,-5.4],"5243231":[63,63,63,2,-1.4],"5309816":[63,63,65,3,1.8],"5314334":[66,66,64,6,0.4],"5325011":[67,66,68,5,3.0],"5462437":[66,66,66,6,2.4],"5327898":[65,65,62,9,0.2],"5246065":[60,60,63,1,-0.5],"5459967":[70,70,70,10,4.7],"5313726":[88,87,89,11,8.2],"5311862":[78,77,82,11,8.2],"5107358":[80,82,73,11,8.6],"5106703":[77,75,85,11,8.7],"5327279":[66,66,66,5,2.9],"5311922":[76,76,76,8,8.3],"5174963":[61,61,63,2,0.7],"5101818":[76,74,80,10,7.1],"5459966":[60,60,63,1,0.8],"5459965":[71,71,73,9,5.3],"5312165":[66,66,66,6,3.3],"5247156":[71,70,71,8,5.8],"5242916":[82,81,79,10,9.7],"5242599":[63,63,64,2,1.1],"5240966":[73,72,75,10,7.8],"5238173":[64,63,66,2,-0.5],"5196943":[61,61,63,2,-0.4],"5312013":[63,63,65,2,-0.6],"4684022":[72,72,71,8,3.6],"5455827":[67,67,67,8,0.3],"5313074":[63,63,62,3,-1.2],"5242263":[65,65,63,4,-1.9],"5458715":[66,66,65,4,-3.0],"5458172":[64,64,65,5,-0.8],"5175058":[77,78,76,5,6.1],"5239571":[90,90,84,11,6.1],"5103631":[86,86,82,11,6.3],"4858604":[94,94,90,11,6.2],"5105827":[85,83,89,11,6.8],"5105468":[75,74,77,10,4.0],"5177051":[82,81,82,11,5.1],"5176310":[82,84,76,10,6.3],"5144502":[73,74,70,7,0.8],"4873147":[78,77,81,11,6.4],"5107196":[66,66,66,3,5.1],"5460802":[63,62,66,5,0.3],"5460889":[69,69,69,10,1.0],"5312284":[68,67,69,3,6.6],"5241436":[66,66,67,5,1.7],"5455042":[62,61,65,2,1.6],"5313387":[67,67,68,6,0.6],"5177186":[66,67,60,11,-0.9],"5060702":[89,90,84,10,10.5],"5460784":[68,68,67,7,-0.9],"5457835":[71,72,69,5,0.7],"5460920":[61,61,62,2,-0.4],"5313935":[62,63,63,3,-0.7],"5241778":[62,63,62,3,-0.5],"5458750":[69,69,69,5,-1.0],"5241711":[67,66,68,3,-1.3],"4683785":[73,72,75,8,3.1],"5463674":[65,65,66,2,6.0],"5325879":[78,79,77,4,2.1],"5313706":[73,72,74,7,6.8],"5312919":[75,75,75,11,5.7],"5458821":[62,63,62,3,0.0],"5458820":[64,64,64,3,-1.1],"5327897":[66,66,64,3,-0.2],"5241071":[67,66,70,2,-2.0],"5458453":[64,64,66,2,-1.6],"5461488":[63,63,62,7,-0.8],"5239623":[71,70,72,4,9.7],"5105783":[61,61,63,2,1.2],"5241385":[67,67,67,2,8.3],"5461694":[66,66,68,4,5.6],"5101858":[81,82,78,11,3.2],"4684799":[89,89,88,11,3.7],"5236222":[85,89,74,11,3.6],"5176359":[82,82,79,11,3.7],"4873151":[92,94,84,11,3.8],"5175078":[71,71,71,11,2.9],"5107567":[81,81,81,9,3.3],"5311972":[73,74,70,11,1.8],"4683941":[70,70,71,11,2.4],"5458208":[80,81,81,12,-1.0],"4895794":[86,84,90,12,-1.4],"5237300":[86,86,88,12,-0.9],"5214643":[75,77,75,12,-1.2],"5177098":[83,84,80,12,-0.9],"5312257":[72,73,70,12,-2.7],"5458206":[75,77,72,12,-2.7],"5176067":[72,74,68,12,-2.9],"5106059":[70,69,75,11,-3.2],"5242999":[68,68,68,7,-0.6],"5175000":[61,60,65,2,-1.8],"4592277":[60,60,63,1,-0.3],"5461290":[60,60,63,1,-0.1],"5461287":[61,61,62,2,-0.2],"5313940":[63,63,62,3,-0.2],"5107296":[73,75,69,3,-4.0],"5462510":[65,65,66,4,-0.2],"5311829":[72,72,73,4,1.8],"5314489":[62,62,65,2,-0.9],"5311912":[78,77,79,10,5.6],"5183809":[81,83,76,11,5.8],"5239707":[90,89,91,11,6.5],"5175171":[88,87,89,11,6.0],"4711258":[85,87,76,11,6.1],"5280899":[75,76,71,10,3.8],"5236225":[77,75,85,11,5.0],"5254324":[69,69,69,10,4.2],"5254323":[74,73,74,11,4.6],"5105980":[90,90,83,11,5.5],"5455531":[61,61,64,2,-0.4],"5041941":[65,65,60,4,-1.9],"5240386":[61,62,61,3,-1.0],"4873210":[65,64,66,4,-0.1],"5461730":[62,61,66,3,-1.2],"5461727":[62,61,64,3,-1.2],"5461726":[67,67,68,2,0.5],"5105834":[63,63,61,3,-1.7],"5107219":[73,74,72,9,-1.5],"5459179":[65,65,66,2,-2.4],"5459304":[84,83,87,8,3.9],"5313283":[68,68,67,6,1.7],"5177192":[67,66,68,5,-1.3],"5242938":[76,75,77,7,8.6],"5241877":[67,67,66,4,-0.8],"5314490":[66,66,67,5,8.3],"5263670":[67,67,64,7,-0.3],"5105819":[66,66,64,6,-0.3],"5292605":[65,66,62,6,-0.7],"5105861":[70,71,67,9,1.9],"5210829":[65,65,66,3,-1.9],"5176313":[79,78,84,9,1.3],"5105859":[80,80,82,9,1.1],"5313370":[80,82,77,9,1.3],"5313243":[88,89,85,9,1.5],"5176212":[85,85,85,9,1.4],"5313373":[80,81,79,9,1.7],"5313371":[70,71,70,8,1.8],"5106862":[65,64,67,2,-2.2],"5313372":[63,64,60,6,-2.1],"5461652":[63,63,61,3,-1.3],"5461647":[66,66,66,4,2.5],"5461646":[66,66,66,6,0.5],"5462435":[71,71,71,9,1.8],"5314330":[89,91,79,11,0.4],"5462432":[74,74,78,9,-2.8],"5314327":[72,72,74,11,0.4],"5247158":[74,76,70,11,1.1],"5462434":[74,73,79,11,0.8],"5252080":[75,77,70,9,2.1],"5107477":[73,74,71,8,-0.8],"5458207":[62,62,61,7,-2.4],"5240264":[69,70,69,8,-3.9],"5239761":[66,66,63,6,-2.1],"5254175":[66,66,65,8,-3.4],"5314708":[66,65,67,3,3.6],"5458442":[84,83,88,9,1.5],"5240587":[84,82,89,11,1.2],"5458448":[77,78,76,12,0.3],"5458444":[82,83,81,12,0.7],"5458441":[80,81,77,12,0.8],"5458445":[69,69,70,11,-1.4],"4875213":[70,68,77,11,-1.8],"5458446":[70,70,69,11,0.0],"5107971":[65,63,67,12,-0.8],"5314344":[61,61,62,2,0.2],"5455114":[67,66,69,7,-0.9],"5313308":[63,60,68,9,0.5],"5174616":[72,72,69,6,8.1],"5461496":[67,67,66,6,1.8],"5174955":[94,95,88,10,3.9],"5242765":[76,75,79,10,2.4],"5314722":[90,91,87,10,4.0],"5313031":[89,88,94,10,4.3],"5176787":[75,72,83,7,5.4],"5178211":[74,74,74,6,7.3],"5351291":[70,71,69,8,-2.2],"5314834":[67,67,65,5,-1.8],"5455676":[62,62,65,4,-1.7],"5329576":[71,72,71,10,-0.4],"5311899":[64,65,61,5,-1.6],"5176231":[73,74,68,10,2.7],"5101653":[84,84,83,8,1.7],"5312913":[68,68,70,6,-0.3],"4858608":[69,69,70,7,6.6],"5314375":[69,69,71,4,-0.1],"5461308":[63,64,60,6,-1.0],"5108891":[73,73,74,2,9.2],"5347039":[62,63,62,4,-0.7],"5144151":[66,66,61,7,0.6],"5169569":[71,70,71,8,6.0],"5210405":[67,66,70,1,8.2],"5041957":[70,70,71,9,7.2],"5176781":[75,74,78,4,3.9],"5314536":[68,68,69,4,2.4],"5461582":[65,65,65,6,2.5],"5143603":[64,64,64,1,-0.9],"5459136":[67,66,68,5,2.9],"5461201":[62,62,64,1,1.4],"5458647":[62,63,62,3,-0.7],"5107783":[62,62,65,3,-0.9],"5462488":[63,63,62,3,-1.4],"5243247":[63,64,62,2,-1.1],"5462489":[64,65,61,4,-1.3],"5314549":[65,65,62,4,-2.3],"5106054":[63,64,61,4,-2.0],"5461205":[62,62,64,2,2.4],"5242554":[64,64,65,4,1.6],"5176664":[70,71,67,4,-2.3],"5458199":[67,67,64,7,-0.3],"5314516":[66,67,61,9,-1.8],"5312285":[65,65,65,6,-1.3],"5310819":[67,67,64,7,-0.6],"5239596":[61,61,62,2,-0.4],"5458778":[63,63,65,2,-0.2],"5351302":[68,69,67,6,0.5],"5242905":[84,84,83,11,4.2],"5239526":[89,88,91,11,4.2],"5313148":[82,84,77,10,4.2],"5210401":[85,85,84,11,3.7],"4895750":[83,83,81,7,4.4],"5174574":[68,67,70,10,-0.8],"4709151":[72,72,71,10,3.4],"5313869":[80,81,81,11,3.0],"4873100":[67,67,67,10,0.3],"5280897":[67,67,65,7,-1.0],"5351293":[66,66,61,6,-0.7],"5314175":[64,64,62,5,0.1],"5311839":[66,66,62,6,-0.1],"5458789":[64,63,66,1,-0.8],"5175886":[63,63,65,1,-0.5],"5174806":[62,62,63,1,-0.5],"5314649":[63,63,63,2,-0.8],"5210861":[63,63,61,4,-1.3],"5459463":[63,64,63,3,0.4],"5314647":[65,64,67,2,5.1],"4683672":[76,75,77,5,8.0],"5060731":[80,80,77,7,7.6],"5462501":[67,68,62,6,-1.2],"5312049":[64,64,61,5,-1.4],"5459442":[61,61,63,2,0.2],"5175358":[61,61,63,1,0.9],"5459387":[60,60,63,1,-0.1],"5459385":[67,67,67,4,-1.7],"5107814":[69,69,68,4,9.4],"5314756":[65,66,66,3,-4.5],"5459653":[65,65,63,3,-0.7],"5176662":[77,78,76,7,2.0],"5175037":[67,67,67,6,-2.0],"5462464":[60,60,63,1,0.1],"5314370":[64,65,60,4,-4.6],"5458776":[68,68,68,5,0.2],"5314164":[60,60,62,1,0.4],"5383766":[65,65,62,5,-0.0],"5238196":[62,62,61,4,-0.6],"5144085":[63,63,61,4,-0.5],"5455003":[62,63,60,5,-1.0],"5265865":[62,62,62,3,-0.4],"5314329":[67,67,68,8,3.1],"5462431":[69,69,68,10,1.0],"5314328":[67,67,66,6,1.1],"5243389":[73,74,73,10,1.2],"5242552":[67,68,62,6,0.3],"5455112":[65,66,65,3,-0.8],"5187522":[60,60,61,4,-1.4],"5459589":[62,63,63,2,1.4],"4873137":[62,61,67,2,0.4],"5459429":[67,67,66,5,0.3],"5459428":[65,65,62,3,-2.7],"5144558":[64,64,61,3,-2.9],"5459432":[66,66,62,3,-3.2],"5313386":[61,61,61,2,-1.4],"5239793":[73,74,73,6,-1.0],"5242636":[61,61,63,1,1.0],"5455812":[60,60,63,1,-0.1],"5314449":[65,62,68,2,3.8],"5461655":[66,66,68,6,0.6],"5454822":[70,70,70,8,5.5],"5210396":[66,63,68,8,2.5],"5460729":[69,68,73,8,-0.5],"5314463":[61,61,64,1,-0.4],"5460837":[64,65,61,2,-2.3],"5461249":[67,67,68,3,5.4],"5460711":[64,64,65,2,-1.2],"5243020":[82,81,86,9,-0.0],"4685013":[70,70,69,8,0.7],"5107178":[68,68,69,5,-2.1],"5106628":[65,66,60,6,-5.1],"4711296":[69,69,70,4,5.4],"5460905":[66,66,66,5,-3.3],"5176285":[66,66,66,7,-2.5],"5144528":[60,60,63,1,-0.1],"5174934":[72,74,69,6,-2.0],"5290627":[66,66,66,6,0.2],"5248174":[64,63,67,5,-2.0],"5312057":[72,73,71,3,0.6],"5331713":[61,61,61,3,0.8],"5239620":[61,61,61,3,-0.8],"5181545":[62,62,64,3,-0.8],"5254318":[75,74,79,6,1.3],"5144088":[63,62,66,1,-1.1],"5456903":[65,65,65,4,-2.4],"5239824":[67,67,66,4,-1.2],"5037875":[69,69,72,2,-2.7],"5176350":[71,71,71,4,-4.3],"5462452":[66,66,63,4,-1.8],"5314352":[75,76,76,5,5.2],"5462544":[70,69,74,6,1.8],"5312320":[62,62,63,2,-0.2],"5174783":[62,62,62,2,-0.2],"5113383":[61,61,62,2,-0.2],"5462433":[64,64,66,4,0.0],"5459397":[64,64,61,5,-2.8],"5459401":[63,62,65,2,-1.2],"5459400":[61,62,61,2,-1.1],"5107184":[65,64,67,2,-3.0],"5459231":[63,63,64,4,-0.4],"5460805":[60,60,64,1,-0.2],"5459513":[60,60,62,3,-0.1],"5241729":[64,64,64,3,2.7],"5458209":[66,66,62,6,-2.5],"4896885":[62,62,61,4,-0.1],"5460839":[61,61,63,1,-0.2],"5459256":[63,63,65,3,-0.7],"5101657":[68,69,67,3,3.3],"5177575":[79,79,78,6,8.3],"5457838":[65,65,67,3,-1.6],"5457837":[60,60,63,1,0.3],"5242438":[61,61,65,2,-0.1],"5144146":[60,60,63,1,-0.1],"5351294":[61,61,62,2,-0.1],"5460135":[63,64,64,2,-1.4],"5460132":[62,62,64,1,-0.5],"5252351":[61,61,63,1,0.4],"5239134":[68,68,70,5,0.5],"5457376":[72,73,71,6,2.6],"5459523":[63,63,65,2,-0.9],"5459524":[64,64,65,3,-2.1],"5459521":[67,67,67,2,-2.9],"5459515":[63,63,66,2,-3.4],"5314518":[65,65,63,3,0.1],"5176093":[67,68,64,4,-0.8],"5176150":[63,64,64,1,-0.5],"5460718":[66,66,65,3,1.9],"5313492":[64,64,65,2,3.2],"5176688":[65,64,68,3,2.4],"5459309":[67,67,68,8,7.4],"4897689":[65,65,66,1,0.0],"5323989":[65,64,66,1,0.0],"5242924":[67,67,68,1,0.0],"5196960":[61,61,63,2,1.0],"5458828":[63,63,61,4,-0.7],"5442783":[65,65,61,4,-1.0],"5459163":[69,69,69,3,1.9],"5175956":[63,63,64,3,-1.5],"5317314":[78,76,85,8,7.2],"5311898":[61,61,63,2,0.5],"4709321":[61,61,63,2,-0.5],"5240540":[62,62,62,2,-0.7],"5105667":[61,61,62,2,-0.5],"5176424":[61,61,62,1,-0.6],"5312999":[64,64,64,2,-0.3],"5243032":[60,60,61,3,-1.3],"5239548":[64,64,64,4,-1.1],"5239547":[62,62,61,4,-1.1],"5101853":[64,64,65,2,-1.8],"5313052":[60,60,63,1,-0.2],"5455009":[60,60,63,1,-0.1],"5455007":[64,65,63,3,1.7],"5311749":[60,60,63,1,-0.1],"5248172":[63,63,62,4,-0.6],"5105828":[62,62,64,3,-0.5],"5461667":[65,65,65,3,-0.4],"5308008":[68,68,65,7,-0.4],"5455842":[65,65,64,2,-0.8],"5313253":[65,65,67,3,-2.1],"5240286":[63,63,65,2,4.7],"5314797":[64,65,61,3,-1.7],"5459308":[62,62,65,2,1.6],"5314284":[68,68,67,4,5.6],"5309819":[66,66,66,6,2.5],"5144577":[65,65,65,6,1.7],"5311731":[67,66,70,6,2.0],"5311730":[70,70,71,10,0.3],"5105888":[64,63,66,3,3.1],"5105758":[66,66,65,6,2.0],"5312008":[68,68,69,5,9.4],"5313293":[66,66,67,4,0.5],"5471911":[61,61,62,2,-0.6],"5174937":[88,89,82,9,4.8],"5455824":[65,66,65,2,-1.7],"5457350":[61,61,62,3,-0.3],"5240269":[61,61,62,2,-0.2],"5174296":[63,63,65,3,-0.3],"5106269":[62,62,64,3,0.5],"5107455":[67,68,65,1,-2.8],"5311973":[79,80,78,12,2.6],"5455680":[68,68,68,6,1.4],"5311984":[70,70,71,7,7.3],"5313820":[67,67,70,1,-3.5],"5312260":[63,63,62,3,-0.6],"5454662":[63,63,64,3,-0.6],"5326290":[61,61,65,3,-1.3],"5238175":[63,63,61,3,-0.7],"5311879":[64,65,64,4,-2.1],"5308443":[67,67,66,4,-1.5],"5174555":[67,68,65,4,-2.3],"5458287":[65,64,66,4,-1.5],"5144478":[65,65,66,4,-1.0],"5210967":[62,62,63,1,-0.2],"5105856":[61,61,65,1,-0.1],"5210402":[64,62,67,1,-0.5],"5307568":[66,67,66,4,4.1],"5239504":[60,60,63,1,-0.1],"5174804":[61,61,63,1,-0.1],"5461613":[62,62,63,2,1.1],"5197991":[62,61,66,1,-1.1],"5314802":[62,62,64,1,-0.6],"5391237":[62,63,62,2,-0.5],"5457862":[65,65,66,3,0.8],"5455682":[62,62,66,1,0.1],"5475372":[61,61,64,1,0.7],"5144059":[69,70,70,5,-0.5],"5314576":[63,62,66,5,1.1],"5241898":[68,68,67,7,1.8],"5243022":[62,61,66,1,-1.2],"5177734":[69,69,68,6,1.7],"5177042":[66,66,67,6,-1.4],"5239778":[61,61,64,2,1.9],"5105487":[68,69,66,1,-1.4],"5144124":[70,70,70,3,2.0],"5311500":[63,63,64,4,1.6],"5142734":[63,62,66,3,-0.5],"5319274":[64,64,66,2,-0.6],"5144499":[67,68,66,6,0.5],"5457698":[63,63,63,3,0.5],"5457696":[65,65,63,3,1.1],"5313084":[62,62,62,3,0.6],"5313083":[68,69,67,4,2.5],"5239721":[62,62,62,3,0.2],"5177358":[61,61,65,1,-0.3],"5461653":[64,64,62,2,-0.8],"5461650":[67,67,67,3,4.6],"5242933":[61,60,64,2,1.7],"5457873":[62,62,64,2,1.7],"5313510":[62,62,65,2,-2.0],"5314211":[67,67,67,5,-1.1],"5455107":[65,65,66,3,-0.4],"5239997":[64,63,65,4,2.6],"5461691":[65,64,66,4,-0.7],"5461689":[70,69,74,10,1.6],"5243265":[70,69,72,5,5.4],"5252064":[64,64,66,2,-2.3],"5174635":[66,66,68,2,-2.4],"5239677":[62,62,63,2,-1.4],"5254178":[65,65,65,1,-1.7],"5240525":[61,61,62,2,-0.5],"5196941":[68,68,69,7,1.9],"5101681":[69,69,68,5,2.9],"5325991":[67,67,67,5,2.9],"5101777":[63,63,61,5,0.1],"5242970":[65,66,64,5,-3.8],"5314725":[63,62,67,4,-3.1],"5461500":[63,63,63,2,-0.9],"5239900":[62,63,62,2,-0.6],"5241640":[72,72,73,4,3.7],"5110430":[62,62,65,2,2.8],"5458770":[60,61,63,1,-0.2],"5239647":[60,61,63,1,-0.1],"5458829":[60,61,63,1,-0.0],"5458827":[61,61,63,2,-0.1],"5177518":[61,61,64,2,-0.2],"5103832":[61,61,62,2,-0.1],"5242615":[63,63,62,2,-1.1],"5314341":[66,67,65,6,-3.1],"5312078":[69,69,71,3,-0.9],"5462783":[64,64,64,3,-1.5],"5462779":[64,65,64,3,-1.0],"5462777":[62,62,65,2,-0.9],"5314735":[62,61,65,2,-0.8],"5311534":[68,67,68,4,4.5],"5107891":[69,70,70,2,5.2],"5458777":[61,61,62,2,-0.3],"5458615":[65,65,63,5,-3.1],"5314732":[64,65,64,3,0.2],"5458173":[63,63,63,4,-0.8],"5174583":[61,61,62,4,-0.7],"5313380":[67,67,68,5,4.6],"5459580":[66,66,66,5,-0.6],"5459575":[61,61,62,2,-0.9],"5315165":[64,65,61,2,-1.2],"5458319":[61,61,62,2,-0.3],"5239523":[76,76,75,4,14.1],"5383736":[62,62,64,3,-0.1],"4433289":[61,61,62,2,-0.1],"5455049":[62,61,65,1,-0.3],"5347038":[61,61,63,2,-0.4],"5238165":[61,61,65,2,-0.3],"5459981":[68,69,60,5,-4.5],"5459980":[64,64,64,3,-1.7],"5312183":[64,64,63,5,-1.8],"5459807":[63,63,63,3,0.8],"5107255":[75,76,75,4,0.0],"5461763":[66,67,67,3,-2.9],"5239550":[68,67,70,4,-1.1],"5116128":[63,64,62,3,-2.1],"5461321":[63,63,64,4,-1.1],"5313895":[63,64,61,3,-0.9],"5461325":[62,63,62,2,-0.6],"5101771":[62,63,63,1,-0.6],"5455013":[62,62,64,2,1.9],"5460130":[60,61,61,2,-1.5],"5460129":[61,61,64,1,-0.8],"5459888":[65,65,62,4,-1.4],"5311608":[63,63,65,1,-0.5],"5242909":[61,61,63,2,0.4],"5241636":[61,61,65,1,-1.1],"5460611":[65,65,64,1,-1.5],"5460609":[64,64,67,1,-1.4],"5461460":[65,65,65,4,5.0],"5313108":[63,62,66,1,-0.8],"5313107":[60,60,62,1,-0.9],"5457737":[63,63,66,1,-1.1],"5238229":[61,61,64,2,-0.2],"5238228":[60,60,63,1,-0.1],"5460606":[68,67,70,3,-3.5],"5242128":[65,65,62,3,-1.8],"5222134":[68,68,66,3,-3.6],"5312349":[62,62,64,1,-0.2],"5458412":[61,61,63,1,-0.6],"5459469":[61,61,62,2,0.5],"5311511":[70,70,70,3,3.3],"5312454":[64,64,65,2,1.8],"5313704":[78,79,74,4,2.3],"5313705":[72,72,72,4,0.3],"5177054":[80,79,85,6,-0.6],"5458447":[64,65,60,7,-2.0],"5144575":[64,65,60,5,-2.2],"5311501":[64,65,61,4,-0.9],"5458727":[62,62,64,2,2.2],"5458726":[64,64,64,3,0.5],"5174578":[60,60,63,1,-0.2],"5174577":[61,61,64,1,-0.2],"5174575":[61,61,63,2,-0.4],"5462747":[65,65,65,4,-2.7],"5462750":[64,65,62,4,-3.7],"5176215":[61,61,62,2,-0.7],"5459581":[61,60,65,2,-2.0],"5314342":[66,64,69,1,9.3],"5311968":[62,62,63,2,0.3],"5461631":[63,64,65,1,-0.6],"5460766":[61,62,63,2,0.8],"5460765":[62,62,64,2,2.3],"5176183":[64,63,66,3,-0.2],"5239794":[62,62,64,3,-1.6],"4609653":[66,67,67,1,-1.4],"5458443":[62,63,63,2,-1.0],"5458439":[63,63,65,2,-1.3],"5174600":[60,60,63,1,-0.1],"5210399":[67,67,67,6,-2.0],"5458613":[64,64,66,1,-0.6],"5243355":[62,62,62,3,0.4],"5313578":[62,62,61,3,-0.3],"5210794":[62,62,61,3,0.1],"5241313":[61,61,62,2,-0.2],"5457804":[65,65,63,3,0.2],"5457806":[63,63,63,3,-0.2],"5179294":[68,68,68,1,-0.4],"5105805":[69,69,71,1,-0.5],"5314509":[67,67,70,2,-1.4],"5106282":[61,61,65,1,-0.2],"5174787":[62,62,64,1,-0.0],"5455030":[60,60,62,1,-0.8],"5455033":[63,63,66,2,-0.6],"5210848":[60,61,63,1,-0.4],"5459232":[62,61,66,2,-0.7],"5241727":[61,61,64,1,-0.4],"5347036":[61,61,63,2,-0.1],"5312015":[67,67,67,3,-2.8],"5243369":[68,68,70,4,-4.1],"4858607":[61,61,63,2,-0.3],"5241487":[61,61,63,1,-0.3],"5177110":[62,62,64,1,-0.5],"5460682":[68,68,68,3,-5.3],"5460680":[70,70,71,3,-6.0],"5461687":[64,64,62,3,-0.2],"5183838":[61,62,62,2,-0.5],"5239564":[64,64,61,5,-0.7],"5239563":[63,63,64,5,-0.9],"5456489":[64,64,65,5,-0.7],"5458424":[61,62,64,1,-0.2],"5458426":[66,66,61,4,-2.2],"5461485":[64,65,60,6,-1.2],"5461484":[65,65,60,6,-0.9],"5239747":[66,66,67,4,3.5],"5461025":[64,64,65,2,-0.9],"5461024":[63,62,65,2,-0.8],"5308604":[61,61,65,1,-0.2],"5325989":[62,62,64,1,-0.4],"5061581":[64,62,68,1,-1.1],"5313590":[65,66,64,5,-3.1],"5314721":[62,63,63,2,-1.1],"5107218":[66,66,65,3,4.4],"5459584":[65,65,66,2,-1.9],"5459583":[63,63,66,2,-1.3],"5314212":[66,65,67,2,-1.9],"5243083":[65,65,66,2,-1.9],"5241737":[67,67,67,2,4.2],"5239650":[60,60,63,1,-0.2],"5458719":[61,61,64,1,-0.6],"5462678":[64,64,66,2,-0.1],"5458421":[65,66,61,3,-2.4],"5458418":[69,70,69,4,-6.1],"5105456":[71,73,68,4,-6.7],"5222156":[61,61,64,2,-0.3],"5327785":[62,62,63,2,-0.3],"5460782":[63,63,65,4,-1.1],"5459514":[61,61,64,1,-0.5],"5313719":[60,60,63,1,-0.2],"5313717":[60,61,63,1,-0.5],"5460906":[62,62,63,1,-0.8],"5460904":[65,66,65,1,-1.8],"5458618":[64,65,66,2,-2.1],"5347034":[63,63,66,2,-0.9],"5455098":[61,61,64,2,2.0],"5461324":[62,62,65,1,-0.5],"5461322":[61,62,63,1,-0.5],"5461323":[62,62,66,1,-0.5],"5460890":[62,62,62,2,-0.2],"5312151":[61,61,64,1,-0.6],"5458756":[61,61,63,1,-0.6],"5312150":[60,60,63,1,-0.3],"5241456":[65,64,67,1,-1.4],"5311994":[60,60,63,1,0.7],"5388939":[60,60,63,1,-0.2],"5460694":[60,60,64,1,-1.1],"5107907":[61,61,63,1,-0.2],"5456488":[60,60,63,1,-0.1],"5240005":[61,61,62,1,-0.5],"5455698":[60,61,63,1,-0.2],"5106810":[66,66,67,1,7.9],"5316935":[66,65,68,2,-2.8],"5177719":[66,66,65,3,-2.9],"5458420":[65,65,66,2,-2.0],"5455099":[60,60,63,1,-0.1],"5459809":[62,62,65,1,-0.9],"5320148":[60,60,63,1,-0.1],"4433625":[69,69,70,3,6.2],"5314224":[60,60,63,1,0.8],"5459590":[61,61,64,1,0.8],"5313516":[63,63,63,2,-0.6],"5459883":[61,62,61,2,-0.4],"5243277":[68,68,70,1,-3.0],"5239597":[60,61,63,1,-0.1],"5462533":[65,65,67,1,8.7],"5105978":[63,63,64,1,-0.0],"5311852":[60,60,63,1,-0.0],"5458112":[60,60,63,1,-0.0],"5239521":[61,61,64,1,-0.0],"5106284":[68,66,72,2,4.8],"4873195":[66,65,67,2,-1.4],"5107162":[62,61,66,1,-0.3],"5263812":[66,65,68,2,0.8],"5314493":[60,60,63,1,-0.1],"5461239":[61,61,63,1,-0.3],"5461237":[60,61,63,1,-0.3],"5455084":[61,62,64,1,-0.2],"5455083":[60,60,63,1,-0.2],"5314301":[61,61,64,1,1.6],"5314300":[63,63,64,1,4.4],"5311606":[62,62,64,1,3.4],"5460783":[65,65,66,1,-0.4],"5105792":[64,63,67,1,-0.3],"5458783":[60,60,62,1,-0.8],"5241603":[62,61,66,1,-0.8]};
function temper(grade, minutes) {
  return Math.round(72 + (grade - 72) * minutes / (minutes + 60))
}
const scores = {};
for (const [id, [ovr, off, def]] of Object.entries(gameRatings)) {
 const minutes = Number(P[id][9]) * gameRatings[id][3]
 if (!(minutes > 0)) continue

 scores[id] = {ovr:temper(ovr, minutes), off:temper(off, minutes), def:temper(def, minutes)}
}
function badge(i) {
  let v = scores[i]?.ovr;
  return `<b class="grade ${v >= 85 ? "elite" : v >= 75 ? "good" : ""}">${v ?? "—"}</b>`;
}
function ratings(i) {
  const r = scores[i];
  return r
    ? `<div class=metrics>${["Overall", "Offense", "Defense", "Potential"].map((n, k) => `<div>${n}<strong>${Object.values(r)[k]}</strong></div>`).join("")}</div>
 <p>Based on ${gameRatings[i][3]} games · Opponent strength ${gameRatings[i][4]>0?"+":""}${gameRatings[i][4]} pts vs. D-I average${gameRatings[i][3]<7?" · Small sample":""}</p>
 <p>${T[P[i][0]][1]} average before adjustment: ${conferenceStrength.get(T[P[i][0]][1])?.toFixed(1) ?? "—"} · Overall adjustment: ${r.ovr - temper(gameRatings[i][0], Number(P[i][9]) * gameRatings[i][3])}</p>
 <details><summary>How ratings work</summary>
 <p>PortalGM uses 30% production, 25% opponent strength, 15% true shooting, 15% defensive stats, 10% production per 40 minutes and 5% consistency. Stronger opponents get more weight. Opponent strength estimates scoring margin against an average team using results against other schools and game location.</p>
 <p>Conference context is worth up to two points. Larger roles in stronger conferences earn a bonus that fades to zero by 89. In weaker conferences only grades above 85 can lose points. A transfer keeps the same grade. Grades are further pulled toward 72 with 60 prior minutes. Sample minutes use matched games × snapshot MPG. Overall, offense and defense are graded separately on a 60–99 national curve. Defense uses steals, blocks and defensive rebounds as proxies. Potential adds up to seven points by class.</p></details>`
    : "<p>Unrated • No matched playing time in the snapshot.</p>";
}
let criteria = {},
  picked = null;
const height = (i) => {
  let h = P[i][5]?.match(/\d+/g);
  return h ? 12 * h[0] + Number(h[1] || 0) : undefined;
};
function advancedFilters() {
  return `<details class=advanced open><summary>Advanced filters <span id=active></span></summary>
 <div class=filters oninput="applyFilter(event.target)">
 <label>Conference<select name=conf><option value="">Any</option>${[
   ...new Set(schools.map((i) => T[i][1])),
 ]
   .sort()
   .map((n) => `<option>${n}</option>`)
   .join("")}</select></label>
 <label>Transfer likelihood<select name="likelihood"><option value="">Any</option><option>Higher</option><option>Medium</option><option>Low</option><option>Unknown</option></select></label>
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
    if (key === "likelihood") return transferSignal(i) === v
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
  const prev = auto ? [...starters()] : d.slots;
  d.slots = arrange(
    s.roster,
    prev.map((i) => (s.roster.includes(i) ? i : null)),
  );
  d.mins = d.slots.map((i, j) => (i && prev[j] === i ? d.mins[j] : 0));
  if (auto) allocate();
  s.starters = d.slots.slice(0,5).filter(Boolean);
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
  return `<section class=depth><div class="row wrap"><h2>Depth Chart</h2><b id=budget aria-live=polite>${budget()}</b><button class=push onclick="allocate();render()">Auto minutes</button><button onclick="picked=null;delete s.depth;s.starters=[];render()">Auto lineup</button></div>
 <p>${picked === null ? "Drag a player or tap two slots to swap. Minutes stay with occupied slots." : "Moving " + P[s.depth.slots[picked]][1] + " · Choose a destination or tap again to cancel."} Reduce minutes before adding more. Changes save automatically.</p>
 ${lineupCourt()}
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
const gradeScale = [
  ["#83162b","#fff"], ["#b5263d","#fff"], ["#f5a6a5","#691425"],
  ["#ffe1dd","#8d2932"], ["#edf0f5","#39465c"],
  ["#d6f5df","#145737"], ["#85dda9","#073f2a"],
  ["#087449","#fff"], ["#00472d","#fff"]
];
function formatGrade(n,k){
 if(n == null) return "—";
 const value=Math.round(n);
 let percentile;
 if(k===5) percentile=(schools.length-value)/(schools.length-1);
 else{
 let below=0,tied=0;
 for(const t of schools){
 const other=Math.round(league[t].values[k]);
 if(other<value)below++;
 if(other===value)tied++;
 }
 percentile=(below+tied/2)/schools.length;
 }
 const [bg,ink]=gradeScale[Math.round(percentile*(gradeScale.length-1))];
 return `<b class="team-grade" style="background:${bg};color:${ink}">${k===5?"#":""}${value}</b>`;
}
function strengthPanel() {
  const now = league[team].values,
    base = baseline[team].values;
  return `<div><div class=row><h3>Team Strength · ${s.sim ? "2027–28" : "2026–27"}</h3><button class="push bare" onclick="explainStrength()">How ratings work</button></div>
 <div class=grades>${labels
   .map((name, k) => {
     const delta = now[k] == null || base[k] == null ? 0 : (Math.round(now[k])-Math.round(base[k]))*(k===5?-1:1);
     return `<div><small>${name}</small>${formatGrade(now[k], k)} <span class="${delta > 0 ? "rise" : delta < 0 ? "fall" : ""}">${delta ? (delta > 0 ? "▲" : "▼") + Math.abs(delta) : "—"}</span></div>`;
   })
   .join(
     "",
   )}</div><small>${rankText(league[team])} · Change vs. original · Model estimates</small></div>`;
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
        available(i) &&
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

// Freeze team context before applying any adjustments or simulated moves.
const sourceRanks = standings(originals)
const conferenceStrength = new Map()
for (const conference of new Set(schools.map(id => T[id][1]))) {
  const values = schools.filter(id => T[id][1] === conference)
    .map(id => sourceRanks[id].score).filter(value => value !== null)
  if (values.length) conferenceStrength.set(conference, values.reduce((sum,n) => sum+n, 0) / values.length)
}

function contextAdjustment(ovr, strength, mpg, games) {
  if (strength == null) return 0
  const role = Math.min(1, Math.max(0, (mpg - 12) / 13)) * Math.min(1, games / 7)
  const edge = Math.min(2, Math.max(-2, strength - 78))
  // Ease the starter bonus out before 90. Only elite grades face a deduction.
  const scale = edge > 0 ? Math.min(1, Math.max(0, (89 - ovr) / 4)) * role
                         : Math.min(1, Math.max(0, (ovr - 85) / 4))
  return Math.sign(edge) * Math.round(Math.abs(edge) * scale)
}

for (const [id, grade] of Object.entries(scores)) {
  const strength = conferenceStrength.get(T[P[id][0]][1])
  const adjustment = contextAdjustment(grade.ovr, strength, Number(P[id][9]), gameRatings[id][3])
  grade.ovr += adjustment
  const growth = { FR: 7, SO: 5, JR: 3, SR: 0 }[P[id][4]] || 0
  grade.potential = Math.min(99, grade.ovr + growth)
}

function transferSignal(id) {
  const games = Number(P[id][8])
  const minutes = Number(P[id][9])
  if (!(games >= 5 && minutes > 0)) return 'Unknown'
  if (minutes >= 25) return 'Low'
  return minutes < 12 ? 'Higher' : 'Medium'
}

function boards() {
  if (!Array.isArray(s.boards) || !s.boards.length) s.boards = [{name:'Favorites', players:[]}]
  return s.boards
}

function activeBoard() {
  return boards()[s.boardIndex || 0] || boards()[0]
}

function boardSelect() {
  return `<select aria-label="Recruiting board" onchange="s.boardIndex=Number(this.value);render();showBoard()">
    ${boards().map((board,index) => `<option value="${index}" ${board===activeBoard()?'selected':''}>${escapeName(board.name)} (${board.players.length})</option>`).join('')}
  </select>`
}

function escapeName(name) {
  return name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}

function createBoard(event) {
  event.preventDefault()
  const name = event.target.elements.boardName.value.trim()
  if (!name) return
  let index = boards().findIndex(board => board.name.toLowerCase() === name.toLowerCase())
  if (index < 0) index = boards().push({name, players:[]}) - 1
  s.boardIndex = index
  render()
  showBoard()
}

function favorite(id, origin) {
  const players = activeBoard().players
  const index = players.indexOf(id)
  if (index >= 0) players.splice(index,1)
  else players.push(id)
  save()
  if (page < 3) rows()
  if (origin === 'profile') profile(id)
  if (origin === 'board') showBoard()
}

function star(id, origin) {
  const saved = activeBoard().players.includes(id)
  return `<button class="star" aria-label="${saved?'Remove':'Favorite'} ${P[id][1]}" aria-pressed="${saved}" onclick="event.stopPropagation();favorite('${id}','${origin}')">${saved?'★':'☆'}</button>`
}

function boardButton() {
  return `<button class="board-link" onclick="showBoard()">★ Recruiting boards · ${escapeName(activeBoard().name)}</button>`
}

function showBoard() {
  const players = activeBoard().players.filter(id => P[id])
  pop('Recruiting boards', `<p>${T[team][0]} · Saved on this browser</p>
    <div class="board-tools">${boardSelect()}
    <form onsubmit="createBoard(event)"><input name="boardName" aria-label="Board name" placeholder="New board name" maxlength="40" required><button>Create</button></form></div>
    <p>Stars save players to the selected board. Choose Compare on two players to see their charts.</p>
    <div class="list">${players.map(id => `<div class="prospect-row">${star(id,'board')}
      <button class="bare" onclick="profile('${id}')">${P[id][1]} · ${scores[id]?.ovr ?? '—'}</button>${compareButton(id)}</div>`).join('') || '<p>Star a player in the portal or on a player profile to get started.</p>'}</div>`)
}

let comparisonPick = null
function compareButton(id) {
  return `<button onclick="comparePlayer('${id}')">${comparisonPick===id?'Cancel pick':comparisonPick?'Compare now':'Compare player'}</button>`
}

function comparePlayer(id) {
  if (!comparisonPick || comparisonPick === id) {
    comparisonPick = comparisonPick ? null : id
    const onBoard = !!modal.querySelector('.board-tools')
    if (page < 3) render()
    if (onBoard) showBoard()
    else modal.close()
    return
  }
  const pair = [comparisonPick,id]
  comparisonPick = null
  if (page < 3) render()
  const metrics = [['Overall','ovr'],['Offense','off'],['Defense','def'],['MPG',9],['PPG',10],['RPG',11],['APG',12],['SPG',13],['BPG',14],['TO',15],['FG%',16],['3P%',18],['FT%',17]]
  const chartRows = metrics.map(([label,key]) => {
    const values = pair.map(player => typeof key === 'string' ? scores[player]?.[key] : P[player][key])
    const max = Math.max(1,...values.map(v => Number(v) || 0))
    const cells = values.map(value => `<td>${value ?? '—'}<span class="track"><span style="width:${100 * (Number(value)||0) / max}%"></span></span></td>`)
    return `<tr>${cells[0]}<th>${label}</th>${cells[1]}</tr>`
  }).join('')
  const heading = player => `<th>${P[player][1]}<small>${T[P[player][0]][3]} · ${P[player][8] ?? '—'} GP</small></th>`
  pop('Player comparison', `<p>2026–27 · Model grades and player averages. Each row scales to its larger value.</p>
    <table class="matchup player-chart"><thead><tr>${heading(pair[0])}<th>Stat</th>${heading(pair[1])}</tr></thead><tbody>${chartRows}</tbody></table>${boardButton()}`)
}

function courtPlayer(index) {
  const id = s.depth.slots[index]
  return `<button class="court-player ${picked === index?'selected':''}" data-slot="${index}" onclick="pick(${index})"
    draggable="${!!id}" ondragstart="event.dataTransfer.setData('application/slot','${index}')"
    ondragover="event.preventDefault()" ondrop="event.preventDefault();swap(Number(event.dataTransfer.getData('application/slot')||-1),${index})">
    <small>${index < 5 ? positions[index] : 'Bench'} · ${scores[id]?.ovr ?? '—'}</small>
    ${id ? face(id) + P[id][1] : 'Open slot'}</button>`
}

function lineupCourt() {
  const five = s.depth.slots.slice(0,5).filter(Boolean)
  const count = five.filter(id => +P[id][8] > 0).length
  return `<div class="court-layout"><div class="floor"><div class="paint"></div>
    ${positions.map((_,index) => courtPlayer(index)).join('')}</div>
    <div class="court-side"><h3>On court · ${five.length}/5</h3>
      ${totalStrip(five)}<small>Sum of player averages · ${count} with stats</small>
      <h3>Bench</h3><div class="subs">${s.depth.slots.map((id,index) => id && index>=5 ? courtPlayer(index) : '').join('') || 'No reserves'}</div>
    </div></div>`
}

// Touch users can drag within the court or tap a reserve and a destination.
main.addEventListener('pointerdown', event => {
  const source = event.target.closest('.court-player')
  if (event.pointerType !== 'touch' || !source || !s.depth.slots[source.dataset.slot]) return
  source.setPointerCapture(event.pointerId)
  let target
  function move(e) {
    target?.classList.remove('target')
    target = document.elementFromPoint(e.clientX,e.clientY)?.closest('.court-player')
    target?.classList.add('target')
  }
  function finish(e) {
    source.removeEventListener('pointermove',move)
    source.removeEventListener('pointerup',finish)
    source.removeEventListener('pointercancel',finish)
    target?.classList.remove('target')
    if (e.type === 'pointerup' && target && target !== source) {
      swap(Number(source.dataset.slot), Number(target.dataset.slot))
    }
  }
  source.addEventListener('pointermove',move)
  source.addEventListener('pointerup',finish)
  source.addEventListener('pointercancel',finish)
})

initializeLeague()
go(0)
