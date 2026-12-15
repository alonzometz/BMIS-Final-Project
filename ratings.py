"""Rebuild the PortalGM game rating table from cached ESPN JSON snapshots.

Run with Python 3 from a directory containing sched/<team ID> and games/<event ID>.
Cache schedules from the ESPN men's college basketball teams/<id>/schedule?season=2027
endpoint and box scores from summary?event=<id> for the same snapshot date.
Prints the JSON for the gameRatings constant in app.js. No network access required.
"""

from pathlib import Path
import json, math, collections, statistics as st, bisect

data = (Path(__file__).parent / "data.js").read_text()
T, P = map(json.loads, data[8:].split(",P="))

events = {}
for i in T:
    try:
        for e in json.load(open("sched/" + i))["events"]:
            c = e["competitions"][0]
            if (
                e["date"] < "2026-12-14T18"
                and c["status"]["type"]["completed"]
                and not c.get("exhibition")
            ):
                a, b = sorted(c["competitors"], key=lambda a: a["homeAway"] != "home")
                events[e["id"]] = (
                    a["id"],
                    b["id"],
                    a["score"]["value"] - b["score"]["value"],
                    c["neutralSite"],
                )
    except Exception as err:
        raise ValueError(i) from err
schedule = collections.defaultdict(list)
for a, b, m, neutral in events.values():
    margin = max(-28, min(28, m - (0 if neutral else 3)))
    if a in T and b in T:
        schedule[a].append((b, margin))
        schedule[b].append((a, -margin))
power = dict.fromkeys(T, 0)
for _ in range(60):
    power = {
        i: sum(power[j] + m for j, m in schedule[i]) / (len(schedule[i]) + 1.5)
        for i in T
    }


def opponent(t, o):
    if o not in T:
        return -24
    return sum(power[j] + m for j, m in schedule[o] if j != t) / (
        1.5 + sum(j != t for j, m in schedule[o])
    )


def parse(f):
    g = json.load(open("games/" + f))
    a, b, m, neutral = events[f]
    out = {}
    for row in g["boxscore"]["players"]:
        t = row["team"]["id"]
        if t not in T:
            continue
        who = b if t == a else a
        opp = round(opponent(t, who) + (0 if neutral else (-2 if t == a else 2)), 2)
        block = row["statistics"][0]
        for player in block["athletes"]:
            i = player["athlete"]["id"]
            if i not in P or P[i][0] != t or player.get("didNotPlay"):
                continue
            vals = dict(zip(block["keys"], player.get("stats", [])))
            if not vals:
                continue
            try:
                mins, pts, reb, ast, to, steals, blocks, dr = [
                    float(vals[x])
                    for x in (
                        "minutes",
                        "points",
                        "rebounds",
                        "assists",
                        "turnovers",
                        "steals",
                        "blocks",
                        "defensiveRebounds",
                    )
                ]
                fg, ft = [
                    int(vals[x].split("-")[-1])
                    for x in (
                        "fieldGoalsMade-fieldGoalsAttempted",
                        "freeThrowsMade-freeThrowsAttempted",
                    )
                ]
                if mins:
                    out[i] = [opp, mins, pts, reb, ast, to, steals, blocks, dr, fg, ft]
            except (ValueError, KeyError):
                continue
    return out


box = {f: parse(f) for f in sorted(events)}
games = collections.defaultdict(list)

for group in box.values():
    for i, line in group.items():
        games[i].append(line)


def clip(x, lo, hi):
    return min(hi, max(lo, x))


def features(lines):
    weights = [2 ** (clip(g[0], -20, 20) / 11) for g in lines]

    def avg(xs):
        return sum(x * w for x, w in zip(xs, weights)) / sum(weights)

    opp, mins, pts, reb, ast, to, stl, blk, dr, fga, fta = map(avg, zip(*lines))
    production = pts + 1.55 * ast + 0.72 * reb - 1.2 * to
    defense = 1.8 * stl + 1.55 * blk + 0.48 * dr
    n = len(lines)
    shots = (fga + 0.44 * fta) * n
    ts = (pts * n / 2 + 30 * 0.54) / (shots + 30)
    per40 = (production + defense + 8) * 40 / (mins + 12)
    impacts = [
        p + 1.55 * a + 0.72 * r - 1.2 * t + 1.8 * s + 1.55 * b + 0.48 * d
        for _, m, p, r, a, t, s, b, d, _, _ in lines
    ]
    consistency = st.mean(impacts) / (st.pstdev(impacts) + 4)
    # Use a player's minutes against each opponent when measuring schedule strength.
    sos = sum(g[0] * max(1, g[1]) * w for g, w in zip(lines, weights)) / (
        sum(g[1] * w for g, w in zip(lines, weights)) + 45
    )
    return [production, sos, ts, defense, per40, consistency]


raw = {i: features(rows) for i, rows in games.items() if P[i][8:] and float(P[i][9])}
pool = [r for i, r in raw.items() if len(games[i]) >= 4 and float(P[i][9]) >= 8]
stats = [(st.mean(v), st.pstdev(v)) for v in zip(*pool)]
groups = [[30, 25, 15, 15, 10, 5], [45, 20, 20, 0, 10, 5], [0, 25, 0, 70, 0, 5]]
values = {}
for i, r in raw.items():
    mins = sum(g[1] for g in games[i])
    trust = math.sqrt(min(1, mins / 160) * min(1, len(games[i]) / 7))
    z = [clip((x - m) / sd, -2.7, 3.3) for x, (m, sd) in zip(r, stats)]
    values[i] = [
        sum(w * x for w, x in zip(weights, z)) / 100 * trust - 1.45 * (1 - trust)
        for weights in groups
    ]


def scale(v):
    ordered = sorted(v)
    cuts = [
        (0, 60),
        (0.16, 65),
        (0.38, 70),
        (0.59, 75),
        (0.78, 80),
        (0.91, 85),
        (0.98, 90),
        (0.997, 95),
        (1, 99),
    ]

    def rate(x):
        quant = (bisect.bisect_right(ordered, x) + bisect.bisect_left(ordered, x)) / (
            2 * len(v)
        )
        for (lo, a), (hi, b) in zip(cuts, cuts[1:]):
            if quant <= hi:
                return round(a + (quant - lo) * (b - a) / (hi - lo))

    return list(map(rate, v))


results = {
    i: [*ratings, len(games[i]), round(raw[i][1], 1)]
    for i, ratings in zip(values, zip(*map(scale, zip(*values.values()))))
}

print(json.dumps(results, separators=(",", ":"), sort_keys=True))
