// All ratings use the same frozen player sample, even after a transfer.
const originals = Object.fromEntries(Object.keys(T).map(id => [id, []]))
for (const id of Object.keys(P)) originals[P[id][0]].push(id)

function strength(roster, selected = []) {
  const rotation = arrange(roster, [...selected]).slice(0,5).filter(Boolean)
  const reserves = roster.filter(id => !rotation.includes(id) && scores[id]).sort(byRating).slice(0,5)
  const starters = rotation.filter(id => scores[id])
  const rated = [...starters,...reserves]
  const minutes = rated.reduce((sum,id) => sum + gameRatings[id][3] * Number(P[id][9]), 0)
  if (rated.length < 5 || minutes < 300 || !starters.length) return [null,null,null,null,null]
  function mean(group, key) {
    return group.length ? group.reduce((sum,id) => sum + scores[id][key], 0) / group.length : null
  }
  function combined(key) {
    const first = mean(starters,key)
    const bench = mean(reserves,key)
    // Each measured reserve carries 6% of the grade, up to a full 30% bench.
    return Math.round(first + ((bench ?? first) - first) * reserves.length * 0.06)
  }
  return [combined('ovr'),combined('off'),combined('def'),Math.round(mean(starters,'ovr')),
    reserves.length ? Math.round(mean(reserves,'ovr')) : null]
}

function standings(rosters, live = false) {
  const grades = Object.fromEntries(Object.entries(rosters).map(([id, roster]) =>
    [id, strength(roster, live ? db[id].depth?.slots ?? db[id].starters : [])]))
  const sorted = Object.values(grades).map(values => values[0]).filter(x => x !== null).sort((a,b) => b - a)
  return Object.fromEntries(Object.entries(grades).map(([id, values]) => {
    const score = values[0]
    const rank = score === null ? null : sorted.indexOf(score) + 1
    return [id, {score, rank, count:sorted.length, values:[...values,rank]}]
  }))
}

let baseline, league
let fitsOnly = false
let owners = new Map()

function refreshLeague() {
  const rosters = Object.fromEntries(schools.map(id => [id, db[id].roster]))
  owners = new Map()
  for (const [schoolId, roster] of Object.entries(rosters)) {
    for (const id of roster) owners.set(id, schoolId)
  }
  league = standings(rosters, true)
}

function removePlayer(state, id) {
  if (state.depth) {
    state.depth.slots = state.depth.slots.map(key => key === id ? null : key)
  }
  state.roster = state.roster.filter(key => key !== id)
  state.starters = state.starters.filter(key => key !== id)
}

function setSeason(nextYear) {
  db.nextYear = nextYear
  for (const id of schools) {
    const state = db[id]
    delete state.depth
    state.sim = nextYear
    state.roster = originals[id].filter(key => !nextYear || P[key][4] !== 'SR')
    state.starters = []
  }
}

function initializeLeague() {
  baseline = standings(originals)
  for (const id of schools) teamState(id)
  const prior = schools.filter(id => db[id].sim)
  if (db.nextYear === undefined && prior.length) {
    // Preserve independent legacy plans before resolving duplicate transfers.
    const plans = prior.map(id => ({id, roster:db[id].roster, starters:db[id].starters, depth:db[id].depth}))
    setSeason(true)
    for (const plan of plans) {
      const state = db[plan.id]
      state.saved.push({roster:plan.roster, starters:plan.starters})
      if (plan.depth) state.depth = plan.depth
      state.roster = [...plan.roster]
      state.starters = [...plan.starters]
    }
    const claims = new Map()
    for (const {id, roster} of plans) {
      for (const key of roster) {
        if (P[key][0] != id && (!claims.has(key) || id === team)) claims.set(key, id)
      }
    }
    for (const id of schools) {
      for (const key of db[id].roster) {
        if (claims.has(key) && claims.get(key) !== id) removePlayer(db[id], key)
      }
    }
  } else if (!db.nextYear) db.nextYear = false
}

function rankText(record) {
  return record.rank ? '#' + record.rank + ' of ' + record.count : 'Unranked · insufficient data'
}

function modelPanel(compare = false) {
  const summary = (year, record) => `<div><small>${year} model</small><b>${record.score ?? '—'} / 100</b>${rankText(record)}</div>`
  return `<div class="model">
    ${compare && s.sim ? summary('2026–27',baseline[team]) : ''}
    ${summary(s.sim ? '2027–28' : '2026–27',league[team])}
    <button onclick="explainStrength()">How ratings work</button></div>`
}

function explainStrength() {
  pop('Team strength estimates', `<p>Player grades use opponent-adjusted game logs. Production 30%, schedule 25%, true shooting 15%, defensive stats 15%, production per 40 minutes 10%, consistency 5%. Short samples are shrunk toward 72 using 60 prior minutes. Conference strength can add up to two overall points for substantial roles or subtract up to two from grades above 85. The bonus fades out by 89. Player profiles show the adjustment.</p>
  <p>The depth chart sets starters. Each rated reserve in the best five contributes 6% of the grade. Rated starters share the rest. Planned minutes are for rotation planning only. At least five rated players and 300 estimated minutes are required. Missing grades are excluded.</p>
  <p>All ${schools.length} programs advance together. National rank compares rounded overall scores in the same season, with tied ranks shared. No incoming recruits are assumed. These are early-season estimates from December 14, 2026.</p><button onclick="go(4)">Edit depth chart</button>`)
}
