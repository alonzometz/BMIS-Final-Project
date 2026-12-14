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
  if(!current || !Array.isArray(current.roster))return db[id]={roster:original(),saved:[]}
  const valid=roster=>[...new Set(roster.map(String).filter(key=>Object.hasOwn(P,key)))]
  current.roster=valid(current.roster)
  current.saved=Array.isArray(current.saved)?current.saved.filter(Array.isArray).map(valid):[]
  current.starters=Array.isArray(current.starters)?valid(current.starters).filter(key=>current.roster.includes(key)).slice(0,5):[]
  return current
}
function go(n,t=team){page=n;team=t;s=teamState(t);q=filter=school='';sort=10;dir=-1;limit=60;detail=false;modal.close();render();scrollTo(0,0)}
function render(){
save()
$('header').innerHTML=`<div><button class=bare onclick="go(0)"><svg style="width:34px;height:34px" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#ff792f"/><g transform="rotate(35 20 20)" fill="none" stroke="#101928" stroke-width="2.3"><path d="M20 0V40M0 20H40M6 5Q24 20 6 35M34 5Q16 20 34 35"/></g></svg><strong>PORTAL<em>GM</em></strong></button><nav>${pages.map((n,i)=>`<button class="${page==i?'active':''}" onclick="go(${i})">${icon(['users','layout-grid','arrow-left-right','columns-2'][i])}${n}</button>`).join('')}</nav><div class="row push">${icon('calendar-days')}<small>${s.sim?'2027–28':'2026–27'}</small></div><button class=bare aria-label="Help" onclick="help()">${icon('circle-help')}</button></div>`
let r=s.roster,t=T[team],sim=s.sim
let heights=r.map(i=>P[i][5]?.match(/\d+/g)).filter(Boolean),h=Math.round(heights.reduce((a,b)=>a+12*b[0]+Number(b[1]||0),0)/heights.length)
let cards=[['Roster Size',r.length,'users','#eaf1ff','#316de3'],['Avg. Height',h?Math.floor(h/12)+"′ "+h%12+"″":'—','ruler','#f1ebff','#8650da'],[sim?'Transfers In':'Returning',sim?r.filter(i=>P[i][0]!=team).length:r.filter(i=>P[i][4]!='SR').length,'user-check','#dff8ef','#0a996d'],[sim?'Departures':'Graduating',sim?original().filter(i=>!r.includes(i)).length:r.filter(i=>P[i][4]=='SR').length,'graduation-cap','#fff0e5','#ec6a20']]
main.innerHTML=(page==1?'':`<div class=hero style="--team:#${team=='150'?'1348ab':t[2]}">${logo(team)}<div><div class=eyebrow>${sim?'Simulated roster':'My team'}</div><div class=row><h1>${t[0]}</h1><button class=bare aria-label="Switch team" onclick="go(1)">${icon('chevron-down')}</button></div><div style="margin-top:8px"><small>${t[1]} &nbsp; • &nbsp; NCAA Division I &nbsp; • &nbsp; ${sim?'2027–28':'2026–27'}</small></div></div><button class="primary push" onclick="${!sim?'simulate()':page==2?'go(0)':'go(2)'}">${icon(!sim?'fast-forward':page==2?'users':'user-plus')} ${!sim?'Sim to Next Year':page==2?'View Roster':'Add Players'}</button></div>`)+(page==0?`<div class=grid>${cards.map(([a,b,c,d,e])=>`<div class=card><span class=tile style="--bg:${d};--fg:${e}">${icon(c)}</span><div><small>${a}</small><div class=number>${b}</div></div></div>`).join('')}</div>${sim?`<div class="row wrap sections"><button onclick="reset()">Reset season</button><button onclick="departed()">Departures</button><button onclick="editRotation()">Starting five (${starters().length}/5)</button><button class=push onclick="snapshot()">${icon('save')} Save roster</button></div>`:''}`:'')+(page==3?comparison():`<section class=sections><div class=tools><h2>${page?pages[page]:'Team Roster'} <span class=count id=count></span></h2><label class=push>${icon('search')}<input aria-label="Search ${page==1?'teams':'players'}" placeholder="Search ${page==1?'teams':'players'}..." oninput="q=this.value.toLowerCase();limit=60;rows()"></label>${page==2?`<select aria-label="School" style="max-width:170px" onchange="school=this.value;limit=60;rows()"><option value="">All teams</option>${schools.filter(i=>i!=team).map(i=>`<option value="${i}">${T[i][0]}</option>`).join('')}</select>`:''}<select aria-label="Filter" onchange="filter=this.value;limit=60;rows()"><option value="">All ${page==1?'Conferences':'Positions'}</option>${(page==1?[...new Set(schools.map(i=>T[i][1]))].sort():['G','F','C']).map(x=>`<option>${x}</option>`).join('')}</select>${page==1?'':`<button onclick="detail=!detail;this.lastChild.textContent=detail?' Basic stats':' More stats';rows()">${icon('sliders-horizontal')} ${detail?'Basic stats':'More stats'}</button>`}</div>${page==2?'<p style="margin:0 22px 18px">Hypothetical candidates from other schools. Listed seniors are excluded. '+(sim?'':'Sim to next year to add players.')+'</p>':''}<div id=results></div></section>`)+`<footer>Men’s Division I basketball &nbsp; • &nbsp; ESPN roster and statistics snapshot, Dec 14, 2026<br>All stats reflect 2026–27. A dash means data is unavailable.</footer>`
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
function value(i,k){let a=P[i];if(k==0)return T[a[0]][3];if(k==4&&s.sim)return ({FR:'SO',SO:'JR',JR:'SR',SR:'SR'})[a[k]];return a[k]}
function rows(){
let teams=page==1,arr=(teams?schools:page==2?ids.filter(i=>P[i][0]!=team&&P[i][4]!='SR'&&(!school||P[i][0]==school)):s.roster).filter(i=>teams?T[i][0].toLowerCase().includes(q)&&(!filter||T[i][1]==filter):P[i][1].toLowerCase().includes(q)&&(!filter||P[i][3]?.includes(filter)))
$('#count').textContent=arr.length
let c=[1,...(page==2?[0]:[]),3,4,5,6,8,9,10,11,12,...(detail?[13,14,15]:[]),16,18,...(detail?[17,7]:[])]
$('#results').innerHTML=!arr.length?'<p style="padding:20px">No matches found.</p>':teams?`<div class=grid>${arr.map(i=>`<button class=team onclick="go(0,'${i}')">${logo(i)}<div>${T[i][0]}<small>${T[i][1]}</small></div></button>`).join('')}</div>`:`<div class="scroll player-table ${detail?'expanded':'compact'}"><table><thead><tr>${c.map(k=>`<th data-col="${k}" class="${k==sort?'sorted':''}" onclick="dir=sort==${k}?-dir:${k}<8?1:-1;sort=${k};rows()">${cols[k].toUpperCase()} ${k==sort?dir<0?'↓':'↑':''}</th>`).join('')}<th></th></tr></thead><tbody>${[...arr].sort((a,b)=>{let x=value(a,sort),y=value(b,sort);return x==null?1:y==null?-1:sort>=8?dir*(x-y):dir*String(x).localeCompare(String(y),'en',{numeric:true})}).slice(0,limit).map(i=>`<tr onclick="profile('${i}')">${c.map(k=>`<td data-col="${k}" class="${sort==k?'sorted':''}">${k==1?`<button class="bare player" onclick="event.stopPropagation();profile('${i}')">${face(i)}${P[i][1]} <span class=jersey>${P[i][2]?'#'+P[i][2]:''}</span></button>`:k==3?`<span class="pos ${P[i][3]}">${P[i][3]||'—'}</span>`:value(i,k)??'—'}</td>`).join('')}<td>${s.sim?`<button ${page==2&&s.roster.includes(i)?'disabled':''} style="padding:7px" onclick="event.stopPropagation();toggle('${i}')">${s.roster.includes(i)?page==2?'On roster':'Drop':'+ Add'}</button>`:icon('chevron-right')}</td></tr>`).join('')}</tbody></table></div>${arr.length>limit?'<button style="margin:15px auto" onclick="limit+=60;rows()">Show more</button>':''}`
icons()
}
function pop(title,body){modal.innerHTML=`<div class=row><h2>${title}</h2><button class="bare push" aria-label="Close" onclick="modal.close()">${icon('x')}</button></div>${body}`;icons();modal.showModal()}
function help(){pop('How to play','<p>Choose your program in All Teams. Each team has its own simulation, stored in this browser.</p><p>Sim to Next Year advances one season. Review graduating seniors and adjust the list for eligibility exceptions. Unknown classes return by default.</p><p>Drop players, restore departures, and add hypothetical transfers from other schools. Save different rosters to compare their production. Click a player for individual stats.</p>')}
function profile(i){pop(P[i][1],`<p>${T[P[i][0]][0]} • 2026–27</p><div class=stats>${cols.map((c,k)=>k<2?'':`<div><small>${c}</small>${P[i][k]??'—'}</div>`).join('')}</div>${s.sim?`<button ${page==2&&s.roster.includes(i)?'disabled':''} class=primary onclick="toggle('${i}')">${s.roster.includes(i)?page==2?'On roster':'Drop player':'Add to roster'}</button>`:''}`)}
function simulate(){pop('Sim to 2027–28',`<p>Checked players will graduate. Seniors are selected by default. Adjust for eligibility exceptions before advancing.</p><div class=list>${original().map(i=>`<label><input type=checkbox value="${i}" ${P[i][4]=='SR'?'checked':''}>${P[i][1]} <b class=push>${P[i][4]||'Unknown'}</b></label>`).join('')}</div><button class=primary onclick="advance()">Advance season</button>`)}
function advance(){s.roster=Array.from(modal.querySelectorAll('input:not(:checked)'),e=>e.value);s.sim=true;go(0)}
function toggle(i){let a=s.roster;if(a.includes(i)){a.splice(a.indexOf(i),1);s.starters=starters().filter(id=>id!==i)}else a.push(i);modal.close();if(page==2){save();rows()}else render()}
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
function departed(){pop('Departures','<div class=list>'+original().filter(i=>!s.roster.includes(i)).map(i=>`<p class=row>${P[i][1]}<button class=push onclick="toggle('${i}')">Restore</button></p>`).join('')+'</div>')}
function reset(){pop('Reset season?',`<p>Restore the original roster and keep saved comparisons.</p><button class=primary onclick="s.sim=false;s.starters=[];s.roster=original();go(0)">Reset season</button>`)}
function snapshot(){s.saved.push([...s.roster]);go(3)}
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

function statRow(previous, built, label, column) {
  const before = rosterTotal(previous, column)
  const after = rosterTotal(built, column)
  const available = before !== null && after !== null
  const lowerWins = column === 15
  const lead = available ? (after - before) * (lowerWins ? -1 : 1) : 0
  const result = available ? 'Tie' : 'No data'
  const cell = (value, wins) => `<td class="${wins ? 'winner' : ''}">
    ${value?.toFixed(1) ?? '—'}
    ${wins ? `<small>Leads by ${Math.abs(lead).toFixed(1)}</small>` : ''}
  </td>`
  return `<tr>
    <th scope="row">${label}${lowerWins ? '<small>Lower wins</small>' : ''}
      ${lead === 0 ? `<small>${result}</small>` : ''}
    </th>
    ${cell(before, lead < 0)}${cell(after, lead > 0)}
  </tr>`
}

function comparison() {
  const previous = original()
  const sets = [previous, s.roster, ...s.saved]
  const coverage = roster => roster.filter(id => Number(P[id][8]) > 0).length
  const heading = (title, roster) => `<th scope="col">${title}<small>${coverage(roster)}/${roster.length} with stats</small></th>`
  return `<section>
    <div class="tools"><h2>Year-over-year comparison</h2><button class="push" onclick="snapshot()">Save current roster</button></div>
    <p class="comparison-note">Each column adds up the players’ 2026–27 per-game averages. Larger rosters can have higher totals. Players without stats are excluded.</p>
    <table class="matchup" aria-label="Previous season versus your roster">
      <thead><tr><th scope="col">Per game</th>${heading('2026–27', previous)}${heading(s.sim ? '2027–28 plan' : 'Current', s.roster)}</tr></thead>
      <tbody>${comparisonStats.map(([label, column]) => statRow(previous, s.roster, label, column)).join('')}</tbody>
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
function lineup(j){pop('Roster details',`<div class=list>${[original(),s.roster,...s.saved][j].map(i=>`<p class=player>${face(i)}${P[i][1]}<small class=push>${P[i][10]||'—'} PPG</small></p>`).join('')}</div>`)}
go(0)
