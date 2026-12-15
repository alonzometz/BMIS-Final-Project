const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),icon=n=>`<i data-lucide="${n}"></i>`,icons=()=>lucide.createIcons(),ids=Object.keys(P),schools=Object.keys(T).sort((a,b)=>T[a][0].localeCompare(T[b][0])),pages=['My Roster','All Teams','Transfer Portal','Compare'],cols=['Team','Player','#','Pos','Class','HT','WT','Hometown','GP','MPG','PPG','RPG','APG','SPG','BPG','TO','FG%','FT%','3P%']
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
  current.saved = snapshots.flatMap(snapshot => {
    // Older saves contain just the player IDs.
    const ids = Array.isArray(snapshot) ? snapshot : snapshot?.roster
    if (!Array.isArray(ids)) return []
    const roster = valid(ids)
    const starters = Array.isArray(snapshot.starters)
      ? valid(snapshot.starters).filter(id => roster.includes(id)).slice(0, 5) : []
    return [{roster, starters}]
  })
  current.starters=Array.isArray(current.starters)?valid(current.starters).filter(key=>current.roster.includes(key)).slice(0,5):[]
  return current
}
function go(n,t=team){historical=advanced=false;years=[];fitsOnly=false;page=n;team=t;s=teamState(t);q=filter=school='';sort=n===2?19:10;dir=-1;limit=60;detail=false;modal.close();render();scrollTo(0,0)}
function render(){
save()
$('header').innerHTML=`<div><button class=bare onclick="go(0)"><svg style="width:34px;height:34px" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#ff792f"/><g transform="rotate(35 20 20)" fill="none" stroke="#101928" stroke-width="2.3"><path d="M20 0V40M0 20H40M6 5Q24 20 6 35M34 5Q16 20 34 35"/></g></svg><strong>PORTAL<em>GM</em></strong></button><nav>${pages.map((n,i)=>`<button class="${page==i?'active':''}" onclick="go(${i})">${icon(['users','layout-grid','arrow-left-right','columns-2'][i])}${n}</button>`).join('')}</nav><div class="row push">${icon('calendar-days')}<small>${s.sim?'2027–28':'2026–27'}</small></div><button class=bare aria-label="Help" onclick="help()">${icon('circle-help')}</button></div>`
let r=s.roster,t=T[team],sim=s.sim
let heights=r.map(i=>P[i][5]?.match(/\d+/g)).filter(Boolean),h=Math.round(heights.reduce((a,b)=>a+12*b[0]+Number(b[1]||0),0)/heights.length)
let cards=[['Roster Size',r.length,'users','#eaf1ff','#316de3'],['Avg. Height',h?Math.floor(h/12)+"′ "+h%12+"″":'—','ruler','#f1ebff','#8650da'],[sim?'Transfers In':'Returning',sim?r.filter(i=>P[i][0]!=team).length:r.filter(i=>P[i][4]!='SR').length,'user-check','#dff8ef','#0a996d'],[sim?'Departures':'Graduating',sim?original().filter(i=>!r.includes(i)).length:r.filter(i=>P[i][4]=='SR').length,'graduation-cap','#fff0e5','#ec6a20']]
main.innerHTML=(page==1?'':`<div class=hero style="--team:#${team=='150'?'1348ab':t[2]}">${logo(team)}<div><div class=eyebrow>${sim?'Simulated roster':'My team'}</div><div class=row><h1>${t[0]}</h1><button class=bare aria-label="Switch team" onclick="go(1)">${icon('chevron-down')}</button></div><div style="margin-top:8px"><small>${t[1]} &nbsp; • &nbsp; NCAA Division I &nbsp; • &nbsp; ${sim?'2027–28':'2026–27'}</small></div></div><button class="primary push" onclick="${!sim?'simulate()':page==2?'go(0)':'go(2)'}">${icon(!sim?'fast-forward':page==2?'users':'user-plus')} ${!sim?'Sim to Next Year':page==2?'View Roster':'Add Players'}</button></div>`)+(page==0?`${modelPanel()}<div class=grid>${cards.map(([a,b,c,d,e])=>`<div class=card><span class=tile style="--bg:${d};--fg:${e}">${icon(c)}</span><div><small>${a}</small><div class=number>${b}</div></div></div>`).join('')}</div>${sim?`<div class="row wrap sections"><button onclick="reset()">Reset season</button><button onclick="departed()">Departures</button><button onclick="editRotation()">Starting five (${starters().length}/5)</button><button class=push onclick="snapshot()">${icon('save')} Save roster</button></div>`:''}`:'')+(page==3?comparison():`<section class=sections><div class=tools><h2>${page?pages[page]:'Team Roster'} <span class=count id=count></span></h2><label class=push>${icon('search')}<input aria-label="Search ${page==1?'teams':'players'}" placeholder="Search ${page==1?'teams':'players'}..." oninput="q=this.value.toLowerCase();limit=60;rows()"></label>${page==2?`<select aria-label="School" style="max-width:170px" onchange="school=this.value;limit=60;rows()"><option value="">All teams</option>${schools.filter(i=>i!=team).map(i=>`<option value="${i}">${T[i][0]}</option>`).join('')}</select>`:''}<select aria-label="Filter" onchange="filter=this.value;limit=60;rows()"><option value="">All ${page==1?'Conferences':'Positions'}</option>${(page==1?[...new Set(schools.map(i=>T[i][1]))].sort():['G','F','C']).map(x=>`<option>${x}</option>`).join('')}</select>${page==1?'':`<button onclick="detail=!detail;this.lastChild.textContent=detail?' Basic stats':' More stats';rows()">${icon('sliders-horizontal')} ${detail?'Basic stats':'More stats'}</button>`}</div>${page==2?'<p style="margin:0 22px 18px">Hypothetical candidates from other schools. Listed seniors are excluded. '+(sim?'':'Sim to next year to add players.')+'</p>':''}${page===2?portalTools():''}<div id=results></div></section>`)+`<footer>Men’s Division I basketball &nbsp; • &nbsp; ESPN roster and statistics snapshot, Dec 14, 2026<br>All stats reflect 2026–27. A dash means data is unavailable.</footer>`
if(storageUnavailable)main.insertAdjacentHTML('afterbegin','<p role="status">Browser storage is unavailable. Changes will last for this session.</p>')
if(page!=3){
  // Roster edits redraw the dashboard while keeping the active search and filters.
  $('input[placeholder]').value=q
  $('select[aria-label="Filter"]').value=filter
  if(page==2)$('select[aria-label="School"]').value=school
  rows()
}
icons()
}
function portalTools() {
  const labels = needLabels(s.roster).map(need => need.label)
  return `<div class="needs">
    <button aria-pressed="${fitsOnly}" onclick="fitsOnly=!fitsOnly;render()">Fits only</button>
    <span>${labels.length ? labels.join(' · ') : 'No clear gaps detected'}</span>
    <button onclick="modelInfo()">How ratings work</button>
    <small>Targets: 4 guards, 3 forwards, 1 center. With five players at 100+ minutes, look for two with 3+ APG and two with 5+ RPG at that sample size.</small>
  </div>`
}
function value(i,k){if(k===19)return ratings[i];let a=P[i];if(k==0)return T[a[0]][3];if(k==4&&s.sim)return ({FR:'SO',SO:'JR',JR:'SR',SR:'SR'})[a[k]];return a[k]}
function rows(){
const needs = page===2 ? needLabels(s.roster) : []
function fit(id) {
  if (s.roster.includes(id)) return ''
  return needs.filter(need => need.matches(id)).map(need => need.label).join(' · ')
}

let teams=page==1,arr=(teams?schools:page==2?ids.filter(i=>P[i][0]!=team&&P[i][4]!='SR'&&(!s.sim||!owners.has(i)||owners.get(i)==P[i][0]||owners.get(i)==team)&&(!fitsOnly||fit(i)||s.roster.includes(i))&&(!school||P[i][0]==school)):s.roster).filter(i=>teams?T[i][0].toLowerCase().includes(q)&&(!filter||T[i][1]==filter):P[i][1].toLowerCase().includes(q)&&(!filter||P[i][3]?.includes(filter)))
$('#count').textContent=arr.length
let c=[1,19,...(page==2?[0]:[]),3,4,5,6,8,9,10,11,12,...(detail?[13,14,15]:[]),16,18,...(detail?[17,7]:[])]
$('#results').innerHTML=!arr.length?'<p style="padding:20px">No matches found.</p>':teams?`<div class=grid>${arr.map(i=>`<button class=team onclick="go(0,'${i}')">${logo(i)}<div>${T[i][0]}<small>${T[i][1]} · ${rankText(league[i])}</small></div></button>`).join('')}</div>`:`<div class="scroll player-table ${detail?'expanded':'compact'}"><table><thead><tr>${c.map(k=>`<th data-col="${k}" class="${k==sort?'sorted':''}" onclick="dir=sort==${k}?-dir:${k}<8?1:-1;sort=${k};rows()">${k===19?'RTG':cols[k].toUpperCase()} ${k==sort?dir<0?'↓':'↑':''}</th>`).join('')}<th></th></tr></thead><tbody>${[...arr].sort((a,b)=>{let x=value(a,sort),y=value(b,sort);return x==null?1:y==null?-1:sort>=8?dir*(x-y):dir*String(x).localeCompare(String(y),'en',{numeric:true})}).slice(0,limit).map(i=>`<tr onclick="profile('${i}')">${c.map(k=>`<td data-col="${k}" class="${sort==k?'sorted':''}">${k==1?`<button class="bare player" onclick="event.stopPropagation();profile('${i}')">${face(i)}${P[i][1]} <span class=jersey>${P[i][2]?'#'+P[i][2]:''}</span></button>${fit(i)?`<small class="fit">${fit(i)}</small>`:''}`:k==3?`<span class="pos ${P[i][3]}">${P[i][3]||'—'}</span>`:value(i,k)??'—'}</td>`).join('')}<td>${s.sim?`<button ${page==2&&s.roster.includes(i)?'disabled':''} style="padding:7px" onclick="event.stopPropagation();toggle('${i}')">${s.roster.includes(i)?page==2?'On roster':'Drop':'+ Add'}</button>`:icon('chevron-right')}</td></tr>`).join('')}</tbody></table></div>${arr.length>limit?'<button style="margin:15px auto" onclick="limit+=60;rows()">Show more</button>':''}`
icons()
}
function pop(title,body){modal.innerHTML=`<div class=row><h2>${title}</h2><button class="bare push" aria-label="Close" onclick="modal.close()">${icon('x')}</button></div>${body}`;icons();modal.showModal()}
function help(){pop('How to play','<p>Choose your program in All Teams. All teams share one simulation in this browser. Signing a player removes him from his prior roster.</p><p>Sim to Next Year advances one season. Review graduating seniors and adjust the list for eligibility exceptions. Unknown classes return by default.</p><p>Drop players, restore departures, and add hypothetical transfers from other schools. Save different rosters to compare their production. Click a player for individual stats.</p>')}
function profile(i){pop(P[i][1],`<p>${T[P[i][0]][0]} • 2026–27</p><p>Model rating: ${ratings[i] ?? "Insufficient data"}</p><div class=stats>${cols.map((c,k)=>k<2?'':`<div><small>${c}</small>${P[i][k]??'—'}</div>`).join('')}</div>${s.sim?`<button ${page==2&&s.roster.includes(i)?'disabled':''} class=primary onclick="toggle('${i}')">${s.roster.includes(i)?page==2?'On roster':'Drop player':'Add to roster'}</button>`:''}`)}
function simulate(){pop('Sim to 2027–28',`<p>Advance all teams together. Listed seniors leave by default and unknown classes stay. Checked players leave your team. Adjust these assumptions before advancing.</p><div class=list>${original().map(i=>`<label><input type=checkbox value="${i}" ${P[i][4]=='SR'?'checked':''}>${P[i][1]} <b class=push>${P[i][4]||'Unknown'}</b></label>`).join('')}</div><button class=primary onclick="advance()">Advance season</button>`)}
function advance() {
  setSeason(true)
  s.roster = Array.from(modal.querySelectorAll('input:not(:checked)'), input => input.value)
  refreshLeague()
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
  refreshLeague()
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
  modal.close()
  render()
}
function departed(){pop('Departures','<div class=list>'+original().filter(i=>!s.roster.includes(i)).map(i=>`<p class=row>${P[i][1]} ${owners.has(i)?' · Recall from '+T[owners.get(i)][0]:''}<button class=push onclick="toggle('${i}')">Restore</button></p>`).join('')+'</div>')}
function reset(){pop('Reset season?',`<p>Reset all teams to 2026–27 and clear transfers and starters? Saved comparisons will remain.</p><button class=primary onclick="setSeason(false);refreshLeague();go(0)">Reset season</button>`)}
function snapshot(){s.saved.push({roster:[...s.roster],starters:[...starters()]});go(3)}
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
    <div class="scroll"><table><thead><tr><th>ROSTER</th><th>PLAYERS</th><th>WITH STATS</th>
      ${comparisonStats.map(([, column]) => `<th>${cols[column]}</th>`).join('')}<th></th></tr></thead>
      <tbody>${sets.map((roster, index) => `<tr onclick="lineup(${index})">
        <td>${['Original','Current'][index] || 'Saved ' + (index - 1)}</td>
        <td>${roster.length}</td><td>${coverage(roster)}</td>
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
  pop('Roster details', `<div class="list">${players}</div>`)
}
initializeLeague()
go(0)
