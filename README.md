# BMIS-Final-Project
## Run locally

Serve the repository with `python -m http.server 3000` and open the root URL.
The downloadable PortalGM.html preserves the original standalone simulator.

## Prepare static files for Cloudflare

From the repository root, run:

```sh
mkdir -p dist
cp -R index.html app.js data.js lucide.js i.woff2 b.woff2 court.svg img PortalGM.html dist/
```

For [Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/), use those two commands as the build step and set the output directory to `dist`. For an existing [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/) project, point `assets.directory` at `./dist`. A Worker also needs a configured public route or workers.dev URL for public access. These instructions prepare the files locally and leave account configuration to the owner.

## Browser regression check

With Python Playwright and Chromium installed, run `python tests/roster_flow.py`. Set `CHROMIUM` if the executable is outside /usr/bin/chromium.
