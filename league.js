// All ratings use the same frozen player sample, even after a transfer.
const originals = Object.fromEntries(Object.keys(T).map(id => [id, []]))
for (const id of Object.keys(P)) originals[P[id][0]].push(id)

function sample(player) {
  const games = Number(player[8])
  const mpg = Number(player[9])
  const stats = player.slice(10, 16)
  if (!(games > 0 && mpg > 0) || stats.length !== 6 ||
      stats.some(x => x == null || x === '' || !Number.isFinite(Number(x)))) return null
  const [points, rebounds, assists, steals, blocks, turnovers] = stats.map(Number)
  const production = points + 0.7 * rebounds + 1.2 * assists + 2 * steals + 1.5 * blocks - 1.5 * turnovers
  return {minutes: games * mpg, mpg, production: games * production}
}

const samples = Object.fromEntries(Object.entries(P).map(([id, player]) => [id, sample(player)]))
const measured = Object.values(samples).filter(Boolean)
const average = measured.reduce((sum, row) => sum + row.production, 0) /
                measured.reduce((sum, row) => sum + row.minutes, 0)

function estimate(row) {
  if (!row) return null
  const margin = (row.production - row.minutes * average) * 40 / (row.minutes + 180)
  return Math.round(Math.max(0, Math.min(100, 50 + 3 * margin)))
}

const ratings = Object.fromEntries(Object.entries(samples).map(([id, row]) => [id, estimate(row)]))

function teamRating(roster) {
  const rotation = roster.filter(id => samples[id]).sort((a,b) => samples[b].mpg - samples[a].mpg).slice(0, 8)
  const minutes = rotation.reduce((sum,id) => sum + samples[id].minutes, 0)
  if (rotation.length < 5 || minutes < 300) return null
  const weight = rotation.reduce((sum,id) => sum + samples[id].mpg, 0)
  const weighted = rotation.reduce((sum,id) => sum + ratings[id] * samples[id].mpg, 0)
  return Number((weighted / weight).toFixed(1))
}

function standings(rosters) {
  const scores = Object.fromEntries(Object.entries(rosters).map(([id, roster]) => [id, teamRating(roster)]))
  const sorted = Object.values(scores).filter(x => x !== null).sort((a,b) => b - a)
  return Object.fromEntries(Object.entries(scores).map(([id, score]) => [id, {
    score, rank: score === null ? null : sorted.indexOf(score) + 1, count: sorted.length
  }]))
}

const baseline = standings(originals)
let league = baseline
let fitsOnly = false
let owners = new Map()

function refreshLeague() {
  const rosters = Object.fromEntries(schools.map(id => [id, db[id].roster]))
  owners = new Map()
  for (const [schoolId, roster] of Object.entries(rosters)) {
    for (const id of roster) owners.set(id, schoolId)
  }
  league = db.nextYear ? standings(rosters) : baseline
}

function removePlayer(state, id) {
  state.roster = state.roster.filter(key => key !== id)
  state.starters = state.starters.filter(key => key !== id)
}

function setSeason(nextYear) {
  db.nextYear = nextYear
  for (const id of schools) {
    const state = db[id]
    state.sim = nextYear
    state.roster = originals[id].filter(key => !nextYear || P[key][4] !== 'SR')
    state.starters = []
  }
}

function initializeLeague() {
  for (const id of schools) teamState(id)
  const prior = schools.filter(id => db[id].sim)
  if (db.nextYear === undefined && prior.length) {
    // Preserve independent legacy plans before resolving duplicate transfers.
    const plans = prior.map(id => ({id, roster:db[id].roster, starters:db[id].starters}))
    setSeason(true)
    for (const plan of plans) {
      const state = db[plan.id]
      state.saved.push({roster:plan.roster, starters:plan.starters})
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
  } else if (!db.nextYear) setSeason(false)
  refreshLeague()
}

function rankText(record) {
  return record.rank ? '#' + record.rank + ' of ' + record.count : 'Unranked · insufficient data'
}

function modelPanel(compare = false) {
  const summary = (year, record) => `<div><small>${year} model</small><b>${record.score ?? '—'} / 100</b>${rankText(record)}</div>`
  return `<div class="model">
    ${compare && s.sim ? summary('2026–27',baseline[team]) : ''}
    ${summary(s.sim ? '2027–28' : '2026–27',league[team])}
    <button onclick="modelInfo()">How ratings work</button></div>`
}

function modelInfo() {
  pop('Model estimates', `<p>December 14, 2026 snapshot. Player production = PTS + 0.7 REB + 1.2 AST + 2 STL + 1.5 BLK − 1.5 TO.</p>
    <p>League average is 50. Each point of production per 40 minutes above or below the minutes-weighted average moves the rating by 3, capped at 0–100. We add 180 league-average minutes to reduce small-sample swings.</p>
    <p>Teams use up to eight rated players with the highest minutes per game, weighted by those minutes. Ranking requires five rated players and 300 combined minutes. Equal scores share a rank.</p>
    <p>Missing lines are excluded. This early sample omits schedule strength, shooting efficiency and much of defense. All ${schools.length} teams advance together. Listed seniors leave by default. Transfers move between rosters. No future recruiting classes are assumed.</p>`)
}

function needLabels(roster) {
  const needs = []
  for (const [position, target, label] of [['G',4,'Guard depth'],['F',3,'Forward depth'],['C',1,'Center depth']]) {
    const matches = id => P[id][3]?.includes(position)
    if (roster.filter(matches).length < target) needs.push({label, matches})
  }
  const experienced = id => samples[id]?.minutes >= 100
  const regulars = roster.filter(experienced)
  if (regulars.length >= 5) {
    for (const [column, minimum, label] of [[12,3,'Playmaking'],[11,5,'Rebounding']]) {
      const matches = id => experienced(id) && Number(P[id][column]) >= minimum
      if (regulars.filter(matches).length < 2) needs.push({label, matches})
    }
  }
  return needs
}
