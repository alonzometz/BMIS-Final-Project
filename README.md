# BMIS-Final-Project
## Run locally

Serve the repository with `python -m http.server 3000` and open the root URL.
The downloadable PortalGM.html preserves the original standalone simulator.

## Prepare static files for Cloudflare

From the repository root, run:

```sh
mkdir -p dist
cp -R index.html app.js league.js seasons.js data.js lucide.js i.woff2 b.woff2 court.svg img PortalGM.html dist/
```

For [Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), use those two commands as the build step and set the output directory to `dist`. For an existing [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/) project, point `assets.directory` at `./dist`. A Worker also needs a configured public route or workers.dev URL for public access. These instructions prepare the files locally and leave account configuration to the owner.

## Browser regression check

With Python Playwright and Chromium installed, run `python tests/roster_flow.py`. Set `CHROMIUM` if the executable is outside /usr/bin/chromium.

## Compare past seasons

Compare → Past seasons uses the bundled `seasons.js` archive. Each entry links to the school's official cumulative men's basketball statistics. The December 14, 2026 snapshot covers 2023–24, 2024–25 and 2025–26 for Alabama, Arizona, Baylor, Duke, Florida, Gonzaga, Houston, Illinois, Indiana, Kansas, Louisville, Maryland, Michigan, Michigan State, NC State, North Carolina, Syracuse, Tennessee, Texas, UConn and Wisconsin.

The archive includes postseason games and players credited with at least one appearance. Gonzaga also includes official roster members without appearances for all three seasons. The [2023–24 player bio](https://gozags.com/sports/mens-basketball/roster/luka-krajnovic/4903) confirms 15 games for Luka Krajnovic, listed twice under different spellings in the cumulative table. Basic divides official team totals by games. Advanced uses season totals for effective FG% (FGM plus half of made threes, divided by FGA), estimated true shooting (points divided by twice the sum of FGA and 0.44 times FTA), assists per turnover, three-point attempt share and free-throw attempts per field goal attempt. The last two describe shot mix and carry no winner. Zero denominators produce a dash.

My roster uses 2026–27 player averages for both the original and rebuilt roster. Advanced scales summed production to 40 player minutes using summed minutes per game. Shooting attempts are unavailable for these players.

## League simulation and rating model

All 365 programs share one browser-local season. Advance removes listed seniors from every original roster, with the active team's checked departures overriding that rule. Unknown classes stay. These are eligibility assumptions. A signing removes the player from his prior roster and starting five. Dropped non-seniors can be signed elsewhere. Restoring a departure recalls him from his current team. Reset restores the entire league and retains saved comparisons.

On first load of a legacy simulation, each team's old plan is also kept as a saved comparison. Active transfer claims take precedence over original membership. If multiple plans claimed a player, the selected program wins, otherwise the first claimant alphabetically wins.

Player grades use the bundled opponent-adjusted ESPN game-log model in `ratings.py`. Overall weights are production 30%, opponent strength 25%, true shooting 15%, defensive proxies 15%, per-40 production 10%, and consistency 5%. The generator standardizes features against players with 4+ games and 8+ MPG, discounts samples below 160 minutes or seven games and maps results onto a 60–99 curve. To limit extremes for brief appearances, each displayed grade uses 72 + (raw grade − 72) × M / (M + 60), rounded to a whole number. M approximates minutes using matched games × snapshot MPG. Unmatched players stay unrated.

The depth chart supplies starters. Automatic lineups prioritize position fit and overall rating. Each of up to five rated reserves contributes 6%, with the rated starters sharing the balance. At least one rated starter, five rated rotation players and 300 estimated minutes are required. National ranks count strictly higher whole-number scores in the same season. Planned minutes do not affect ratings. Old roster-only saves use automatic starters for recomputed estimates.

Portal candidates are hypothetical. Depth targets are four guards, four forwards and two centers. Skill targets require three games and 12 MPG. Look for two players at 3 APG, two at 5 RPG, one at 1 BPG, three at 10 PPG and three at 36% from three. Shooting volume is unavailable, so the percentage flag is preliminary. These December 14, 2026 estimates omit future recruits and role changes.

## Scouting and lineup tools

Conference strength is the mean original automatic team grade before context adjustments. The difference from 78 is capped at ±2. Positive adjustments scale from zero at 12 MPG to full at 25 MPG, scale with matched games up to seven, and fade between 85 and 89 OVR. Negative adjustments scale from zero at 85 to full at 89. Round the magnitude to the nearest whole point. The original conference stays fixed after transfers. The thresholds are modeling choices. No school has a rating ceiling below 90.

Transfer likelihood is a playing-time scenario only. At least five games and positive minutes are required. Roles below 12 MPG are labeled Higher, 12 to under 25 Medium, and 25+ Low. No offer values, personal intentions or verified portal entries are inferred.

In Transfer Portal, create a recruiting board and use stars to save prospects. Boards belong to the selected school in this browser. Select Compare player for one prospect and Compare now for another, or choose players from their profiles. In Depth Chart, drag a bench player onto the court or tap two cards. The projected five share the existing depth chart and show summed historical player averages.
