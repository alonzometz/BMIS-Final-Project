# BMIS-Final-Project
## Run locally

Serve the repository with `python -m http.server 3000` and open the root URL.
The downloadable PortalGM.html preserves the original standalone simulator.

## Prepare static files for Cloudflare

From the repository root, run:

```sh
mkdir -p dist
cp -R index.html app.js seasons.js data.js lucide.js i.woff2 b.woff2 court.svg img PortalGM.html dist/
```

For [Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), use those two commands as the build step and set the output directory to `dist`. For an existing [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/) project, point `assets.directory` at `./dist`. A Worker also needs a configured public route or workers.dev URL for public access. These instructions prepare the files locally and leave account configuration to the owner.

## Browser regression check

With Python Playwright and Chromium installed, run `python tests/roster_flow.py`. Set `CHROMIUM` if the executable is outside /usr/bin/chromium.

## Compare past seasons

Compare → Past seasons uses the bundled `seasons.js` archive. Each entry links to the school's official cumulative men's basketball statistics. The December 14, 2026 snapshot covers 2023–24, 2024–25 and 2025–26 for Alabama, Arizona, Baylor, Duke, Florida, Gonzaga, Houston, Illinois, Indiana, Kansas, Louisville, Maryland, Michigan, Michigan State, NC State, North Carolina, Syracuse, Tennessee, Texas, UConn and Wisconsin.

The archive includes postseason games and players credited with at least one appearance. Gonzaga also includes official roster members without appearances for all three seasons. The [2023–24 player bio](https://gozags.com/sports/mens-basketball/roster/luka-krajnovic/4903) confirms 15 games for Luka Krajnovic, listed twice under different spellings in the cumulative table. Basic divides official team totals by games. Advanced uses season totals for effective FG% (FGM plus half of made threes, divided by FGA), estimated true shooting (points divided by twice the sum of FGA and 0.44 times FTA), assists per turnover, three-point attempt share and free-throw attempts per field goal attempt. The last two describe shot mix and carry no winner. Zero denominators produce a dash.

My roster uses 2026–27 player averages for both the original and rebuilt roster. Advanced scales summed production to 40 player minutes using summed minutes per game. Shooting attempts are unavailable for these players.
